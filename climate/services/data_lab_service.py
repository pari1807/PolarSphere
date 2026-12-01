"""
Climate Data Lab Service
Parses CSV (including multi-header NSIDC & NASA GISTEMP formats), XLSX, and NetCDF (.nc)
files using pandas and xarray, performs aggregation, anomaly calculation, linear trend
analysis, and prepares chart-ready series and CSV exports.
"""
import io
import os
import re
import numpy as np
import pandas as pd
import xarray as xr


MAX_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB limit


def _detect_column_role(col_name, series):
    low = str(col_name).lower().strip()
    if any(k in low for k in ('date', 'time', 'year', 'timestamp')):
        return 'time'
    if 'lat' in low:
        return 'latitude'
    if 'lon' in low:
        return 'longitude'
    if any(k in low for k in ('extent', 'ice', 'area')):
        return 'sea_ice'
    if any(k in low for k in ('temp', 'tas', 'sst', 'j-d', 'anomaly', 'glob', 't2m')):
        return 'temperature'
    if any(k in low for k in ('precip', 'rain', 'pr')):
        return 'precipitation'
    if any(k in low for k in ('wind', 'gust')):
        return 'wind'
    if pd.api.types.is_numeric_dtype(series):
        return 'numeric'
    return 'categorical'


def parse_climate_dataframe(file_path, file_format):
    """
    Robust scientific parser handling:
    - NSIDC Sea Ice Index v4 CSVs (two header rows: Year, Month, Day, Extent, Missing, Source Data / YYYY, MM, DD...)
    - NASA GISTEMP v4 CSVs (title line 1: 'Land-Ocean: Global Means', header line 2, '***' missing tokens)
    - Standard CSVs with '#' comment lines
    - Excel (.xlsx) sheets
    - NetCDF (.nc / .netcdf) files converted cleanly to a tidy DataFrame
    """
    preset = 'generic'

    if file_format == 'xlsx':
        df = pd.read_excel(file_path)
    elif file_format == 'netcdf':
        ds = xr.open_dataset(file_path)
        df = ds.to_dataframe().reset_index()
        ds.close()
        preset = 'netcdf_grid'
    else:
        # Read first 15 lines to detect NSIDC or NASA GISTEMP headers
        with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
            head_lines = [f.readline() for _ in range(15)]

        first_line = (head_lines[0] if head_lines else '').strip()
        second_line = (head_lines[1] if len(head_lines) > 1 else '').strip()

        if 'Land-Ocean:' in first_line or ('Year,Jan,Feb,Mar' in second_line):
            # NASA GISTEMP v4 CSV
            df = pd.read_csv(file_path, skiprows=1, na_values=['***', '****', 'NA', ''])
            df.columns = [str(c).strip() for c in df.columns]
            preset = 'nasa_gistemp'
        elif ('Year' in first_line and 'Extent' in first_line) and (
            'YYYY' in second_line or 'million' in second_line.lower()
        ):
            # NSIDC Sea Ice Index v4 CSV (has units sub-header on line 2)
            df = pd.read_csv(file_path, skiprows=[1], skipinitialspace=True)
            df.columns = [str(c).strip() for c in df.columns]
            if {'Year', 'Month', 'Day'}.issubset(df.columns):
                df['Date'] = pd.to_datetime(
                    df[['Year', 'Month', 'Day']].rename(columns={'Year': 'year', 'Month': 'month', 'Day': 'day'}),
                    errors='coerce',
                ).dt.strftime('%Y-%m-%d')
            preset = 'nsidc_sea_ice'
        else:
            # Skip leading '#' comment lines
            skip = 0
            for ln in head_lines:
                if ln.strip().startswith('#') or not ln.strip():
                    skip += 1
                else:
                    break
            df = pd.read_csv(file_path, skiprows=skip, skipinitialspace=True, na_values=['***', 'NA', 'NaN', '-9999'])
            df.columns = [str(c).strip() for c in df.columns]

    # Clean empty rows
    df = df.dropna(how='all').reset_index(drop=True)

    # Convert Year-only integer column cleanly if Date not present
    if 'Date' not in df.columns and 'Year' in df.columns:
        try:
            df['Year'] = pd.to_numeric(df['Year'], errors='coerce')
        except Exception:
            pass

    # Build metadata per column
    columns_meta = []
    for col in df.columns:
        ser = df[col]
        missing = int(ser.isna().sum())
        role = _detect_column_role(col, ser)
        dtype_str = str(ser.dtype)
        col_info = {
            'name': str(col),
            'dtype': dtype_str,
            'role': role,
            'missing': missing,
            'is_numeric': bool(pd.api.types.is_numeric_dtype(ser)),
        }
        if col_info['is_numeric'] and ser.dropna().shape[0] > 0:
            col_info['min'] = round(float(ser.min()), 4)
            col_info['max'] = round(float(ser.max()), 4)
        columns_meta.append(col_info)

    # Detect date range if Date or Year exists
    date_start, date_end = '', ''
    if 'Date' in df.columns:
        valid_dates = df['Date'].dropna().astype(str)
        if not valid_dates.empty:
            date_start, date_end = str(valid_dates.min()), str(valid_dates.max())
    elif 'Year' in df.columns:
        valid_yrs = pd.to_numeric(df['Year'], errors='coerce').dropna()
        if not valid_yrs.empty:
            date_start, date_end = str(int(valid_yrs.min())), str(int(valid_yrs.max()))
    else:
        for cm in columns_meta:
            if cm['role'] == 'time':
                vals = df[cm['name']].dropna().astype(str)
                if not vals.empty:
                    date_start, date_end = str(vals.iloc[0]), str(vals.iloc[-1])
                break

    return df, columns_meta, date_start, date_end, preset


def get_dataset_preview(df, max_rows=20):
    sample = df.head(max_rows).copy()
    records = sample.to_dict(orient='records')
    clean_records = []
    for rec in records:
        clean_rec = {}
        for k, v in rec.items():
            if pd.isna(v):
                clean_rec[str(k)] = None
            elif hasattr(v, 'isoformat'):
                clean_rec[str(k)] = v.isoformat()
            elif isinstance(v, (np.integer,)):
                clean_rec[str(k)] = int(v)
            elif isinstance(v, (float, np.floating)):
                clean_rec[str(k)] = None if (np.isnan(v) or np.isinf(v)) else float(v)
            else:
                clean_rec[str(k)] = v
        clean_records.append(clean_rec)
    return clean_records


def run_climate_analysis(df, config):
    """
    Executes variable selection, date filtering, aggregation, unit conversion,
    missing value handling, anomaly calculation, descriptive stats & linear trend.
    """
    x_col = config.get('x_col')
    y_cols = config.get('y_cols') or []
    if isinstance(y_cols, str):
        y_cols = [y_cols]
    chart_type = config.get('chart_type', 'line')
    aggregation = config.get('aggregation', 'raw')  # raw, monthly, yearly
    missing_mode = config.get('missing_mode', 'drop')  # drop, interpolate, zero
    date_from = config.get('date_from')
    date_to = config.get('date_to')
    calc_anomaly = bool(config.get('calc_anomaly', False))
    baseline_start = config.get('baseline_start')
    baseline_end = config.get('baseline_end')
    unit_conversion = config.get('unit_conversion', 'none')  # none, c_to_f, f_to_c, k_to_c

    if not x_col or x_col not in df.columns:
        x_col = df.columns[0]
    y_cols = [c for c in y_cols if c in df.columns]
    if not y_cols:
        num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c]) and c != x_col]
        if num_cols:
            y_cols = [num_cols[0]]

    work = df[[x_col] + y_cols].copy()

    # Coerce numeric Y columns
    for yc in y_cols:
        work[yc] = pd.to_numeric(work[yc], errors='coerce')

    # Handle missing values
    if missing_mode == 'interpolate':
        for yc in y_cols:
            work[yc] = work[yc].interpolate(method='linear')
        work = work.dropna(subset=y_cols)
    elif missing_mode == 'zero':
        work[y_cols] = work[y_cols].fillna(0)
    else:
        work = work.dropna(subset=y_cols)

    # Unit conversion (temperature)
    if unit_conversion == 'c_to_f':
        for yc in y_cols:
            work[yc] = work[yc] * 9.0 / 5.0 + 32.0
    elif unit_conversion == 'f_to_c':
        for yc in y_cols:
            work[yc] = (work[yc] - 32.0) * 5.0 / 9.0
    elif unit_conversion == 'k_to_c':
        for yc in y_cols:
            work[yc] = work[yc] - 273.15

    # Date filtering / Temporal aggregation
    is_date_x = False
    if x_col.lower() in ('date', 'time', 'timestamp') or 'date' in x_col.lower():
        parsed = pd.to_datetime(work[x_col], errors='coerce')
        if parsed.notna().sum() > len(work) * 0.5:
            is_date_x = True
            work['_dt'] = parsed
            work = work.dropna(subset=['_dt']).sort_values('_dt')
            if date_from:
                work = work[work['_dt'] >= pd.to_datetime(date_from)]
            if date_to:
                work = work[work['_dt'] <= pd.to_datetime(date_to)]
            if aggregation == 'monthly':
                work['_bucket'] = work['_dt'].dt.to_period('M').astype(str)
                work = work.groupby('_bucket', as_index=False)[y_cols].mean().rename(columns={'_bucket': x_col})
            elif aggregation == 'yearly':
                work['_bucket'] = work['_dt'].dt.year.astype(str)
                work = work.groupby('_bucket', as_index=False)[y_cols].mean().rename(columns={'_bucket': x_col})
            else:
                work[x_col] = work['_dt'].dt.strftime('%Y-%m-%d')
                work = work.drop(columns=['_dt'])
    elif x_col.lower() == 'year':
        work[x_col] = pd.to_numeric(work[x_col], errors='coerce')
        work = work.dropna(subset=[x_col]).sort_values(x_col)
        if date_from and str(date_from)[:4].isdigit():
            work = work[work[x_col] >= int(str(date_from)[:4])]
        if date_to and str(date_to)[:4].isdigit():
            work = work[work[x_col] <= int(str(date_to)[:4])]

    # Optional Anomaly Calculation
    anomaly_note = None
    if calc_anomaly and y_cols:
        base_mask = pd.Series([True] * len(work), index=work.index)
        if baseline_start and baseline_end:
            x_str = work[x_col].astype(str)
            base_mask = (x_str >= str(baseline_start)) & (x_str <= str(baseline_end))
        for yc in y_cols:
            ref_mean = work.loc[base_mask, yc].mean() if base_mask.any() else work[yc].mean()
            work[yc] = work[yc] - ref_mean
        anomaly_note = f"Anomalies computed relative to {baseline_start or 'series start'}–{baseline_end or 'series end'} mean."

    # Compute descriptive statistics & linear trend on primary Y variable
    stats = {}
    for yc in y_cols:
        vals = work[yc].dropna().values
        if len(vals) == 0:
            continue
        slope = 0.0
        if len(vals) >= 2:
            idx_x = np.arange(len(vals), dtype=float)
            slope = float(np.polyfit(idx_x, vals, 1)[0])
        stats[yc] = {
            'count': int(len(vals)),
            'mean': round(float(np.mean(vals)), 4),
            'min': round(float(np.min(vals)), 4),
            'max': round(float(np.max(vals)), 4),
            'std': round(float(np.std(vals)), 4),
            'trend_slope_per_step': round(slope, 6),
            'direction': 'Increasing' if slope > 1e-6 else 'Decreasing' if slope < -1e-6 else 'Stable',
        }

    # Histogram mode
    if chart_type == 'histogram' and y_cols:
        primary = y_cols[0]
        vals = work[primary].dropna().values
        if len(vals) > 0:
            counts, edges = np.histogram(vals, bins=min(20, max(5, int(np.sqrt(len(vals))))))
            hist_data = [
                {'bin': f"{edges[i]:.2f}–{edges[i+1]:.2f}", 'count': int(counts[i])}
                for i in range(len(counts))
            ]
            return {
                'chart_type': 'histogram',
                'x_col': 'bin',
                'y_cols': ['count'],
                'series': hist_data,
                'stats': stats,
                'anomaly_note': anomaly_note,
                'total_points': int(len(vals)),
            }

    # Downsample gracefully if > 1500 points to keep browser crisp
    total_points = len(work)
    if total_points > 1500:
        step = max(1, total_points // 1200)
        plot_df = work.iloc[::step].copy()
    else:
        plot_df = work

    series = []
    for _, row in plot_df.iterrows():
        pt = {x_col: str(row[x_col]) if not isinstance(row[x_col], (int, float)) else row[x_col]}
        for yc in y_cols:
            v = row[yc]
            pt[yc] = None if pd.isna(v) else round(float(v), 4)
        series.append(pt)

    return {
        'chart_type': chart_type,
        'x_col': x_col,
        'y_cols': y_cols,
        'series': series,
        'stats': stats,
        'anomaly_note': anomaly_note,
        'total_points': total_points,
        'plotted_points': len(series),
        'csv_export': work.to_csv(index=False),
    }
