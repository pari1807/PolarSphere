"""
API Views for:
- Module 2: Global Climate Dataset Library (/api/climate-datasets/)
- Module 3: Climate Data Lab (/api/climate-lab/)
- Module 4: Country Climate Outlook & Polar Connections (/api/climate-outlook/)
"""
import os
import tempfile
import requests
from django.core.files.base import ContentFile
from django.http import HttpResponse
from rest_framework import status as drf_status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import ClimateDataset, UserClimateUpload, SavedClimateAnalysis
from .serializers import (
    ClimateDatasetSerializer,
    UserClimateUploadSerializer,
    SavedClimateAnalysisSerializer,
)
from .services.data_lab_service import (
    MAX_UPLOAD_BYTES,
    parse_climate_dataframe,
    get_dataset_preview,
    run_climate_analysis,
)
from .services.country_outlook_service import (
    COUNTRIES,
    get_country_historical,
    get_country_seasonal,
    get_country_projections,
    get_country_polar_connections,
    generate_country_report_pdf,
)


# ─────────────────────────────────────────────────────────────────
# MODULE 2: GLOBAL CLIMATE DATASET LIBRARY
# ─────────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_climate_datasets(request):
    qs = ClimateDataset.objects.filter(is_active=True)
    dtype = request.GET.get('type')
    search = request.GET.get('search')
    if dtype and dtype != 'all':
        qs = qs.filter(dataset_type=dtype)
    if search:
        qs = qs.filter(title__icontains=search) | qs.filter(provider__icontains=search) | qs.filter(description__icontains=search)
    return Response(ClimateDatasetSerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_climate_dataset_detail(request, dataset_id):
    try:
        ds = ClimateDataset.objects.get(pk=dataset_id, is_active=True)
    except ClimateDataset.DoesNotExist:
        return Response({'error': 'Dataset not found.'}, status=404)
    return Response(ClimateDatasetSerializer(ds).data)


# ─────────────────────────────────────────────────────────────────
# MODULE 3: CLIMATE DATA LAB (Private Per-User Uploads & Analysis)
# ─────────────────────────────────────────────────────────────────
def _detect_format(filename):
    low = (filename or '').lower()
    if low.endswith('.csv') or low.endswith('.txt'):
        return 'csv'
    if low.endswith('.xlsx'):
        return 'xlsx'
    if low.endswith('.nc') or low.endswith('.netcdf'):
        return 'netcdf'
    return None


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def api_lab_upload(request):
    uploaded = request.FILES.get('file')
    if not uploaded:
        return Response({'error': 'Please attach a CSV, XLSX, or NetCDF (.nc) file.'}, status=400)
    if uploaded.size > MAX_UPLOAD_BYTES:
        return Response({'error': 'File exceeds the 25 MB upload limit.'}, status=400)

    fmt = _detect_format(uploaded.name)
    if not fmt:
        return Response({'error': 'Unsupported format. Supported formats: CSV, XLSX, NetCDF (.nc).'}, status=400)

    title = (request.data.get('title') or uploaded.name).strip()
    obj = UserClimateUpload.objects.create(
        user=request.user,
        title=title,
        original_filename=uploaded.name,
        file=uploaded,
        file_format=fmt,
        file_size_bytes=uploaded.size,
    )

    try:
        df, cols_meta, d_start, d_end, preset = parse_climate_dataframe(obj.file.path, fmt)
        obj.row_count = int(df.shape[0])
        obj.col_count = int(df.shape[1])
        obj.columns_metadata = cols_meta
        obj.date_range_start = d_start
        obj.date_range_end = d_end
        obj.detected_preset = preset
        obj.save()
        preview = get_dataset_preview(df, max_rows=20)
    except Exception as exc:
        obj.delete()
        return Response({'error': f'Failed to parse scientific dataset: {exc}'}, status=400)

    return Response({
        'upload': UserClimateUploadSerializer(obj).data,
        'preview_rows': preview,
    }, status=drf_status.HTTP_201_CREATED)


SAMPLE_SOURCES = {
    'nsidc_arctic': {
        'title': 'NSIDC Arctic Sea Ice Extent Daily v4.0',
        'filename': 'N_seaice_extent_daily_v4.0.csv',
        'url': 'https://noaadata.apps.nsidc.org/NOAA/G02135/north/daily/data/N_seaice_extent_daily_v4.0.csv',
    },
    'nsidc_antarctic': {
        'title': 'NSIDC Antarctic Sea Ice Extent Daily v4.0',
        'filename': 'S_seaice_extent_daily_v4.0.csv',
        'url': 'https://noaadata.apps.nsidc.org/NOAA/G02135/south/daily/data/S_seaice_extent_daily_v4.0.csv',
    },
    'nasa_gistemp': {
        'title': 'NASA GISTEMP v4 Global Mean Temperature Anomalies',
        'filename': 'GLB.Ts+dSST.csv',
        'url': 'https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts%2BdSST.csv',
    },
}


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_lab_load_sample(request):
    sample_key = request.data.get('sample')
    spec = SAMPLE_SOURCES.get(sample_key)
    if not spec:
        return Response({'error': 'Unknown sample key.'}, status=400)

    try:
        res = requests.get(spec['url'], headers={'User-Agent': 'PolarSphere-DataLab/2.0'}, timeout=25)
        if res.status_code != 200:
            return Response({'error': f'Upstream sample returned HTTP {res.status_code}.'}, status=502)
        raw_bytes = res.content
    except requests.exceptions.RequestException as exc:
        return Response({'error': f'Could not download sample from provider ({exc}). You may download it locally and upload the CSV directly.'}, status=502)

    obj = UserClimateUpload(
        user=request.user,
        title=spec['title'],
        original_filename=spec['filename'],
        file_format='csv',
        file_size_bytes=len(raw_bytes),
    )
    obj.file.save(spec['filename'], ContentFile(raw_bytes), save=True)

    try:
        df, cols_meta, d_start, d_end, preset = parse_climate_dataframe(obj.file.path, 'csv')
        obj.row_count = int(df.shape[0])
        obj.col_count = int(df.shape[1])
        obj.columns_metadata = cols_meta
        obj.date_range_start = d_start
        obj.date_range_end = d_end
        obj.detected_preset = preset
        obj.save()
        preview = get_dataset_preview(df, max_rows=20)
    except Exception as exc:
        obj.delete()
        return Response({'error': f'Failed to parse downloaded sample: {exc}'}, status=400)

    return Response({
        'upload': UserClimateUploadSerializer(obj).data,
        'preview_rows': preview,
    }, status=drf_status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_lab_datasets(request):
    uploads = UserClimateUpload.objects.filter(user=request.user)
    return Response(UserClimateUploadSerializer(uploads, many=True).data)


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def api_lab_dataset_detail(request, upload_id):
    try:
        obj = UserClimateUpload.objects.get(pk=upload_id, user=request.user)
    except UserClimateUpload.DoesNotExist:
        return Response({'error': 'Dataset not found or access denied.'}, status=404)

    if request.method == 'DELETE':
        if obj.file and os.path.exists(obj.file.path):
            try:
                os.remove(obj.file.path)
            except OSError:
                pass
        obj.delete()
        return Response({'message': 'Dataset deleted.'})

    df, _, _, _, _ = parse_climate_dataframe(obj.file.path, obj.file_format)
    preview = get_dataset_preview(df, max_rows=20)
    return Response({
        'upload': UserClimateUploadSerializer(obj).data,
        'preview_rows': preview,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_lab_analyze(request, upload_id):
    try:
        obj = UserClimateUpload.objects.get(pk=upload_id, user=request.user)
    except UserClimateUpload.DoesNotExist:
        return Response({'error': 'Dataset not found or access denied.'}, status=404)

    try:
        df, _, _, _, _ = parse_climate_dataframe(obj.file.path, obj.file_format)
        result = run_climate_analysis(df, request.data)
        return Response(result)
    except Exception as exc:
        return Response({'error': f'Analysis failed: {exc}'}, status=400)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def api_lab_analyses(request):
    if request.method == 'GET':
        items = SavedClimateAnalysis.objects.filter(user=request.user).select_related('upload')
        return Response(SavedClimateAnalysisSerializer(items, many=True).data)

    upload_id = request.data.get('upload_id')
    try:
        upload = UserClimateUpload.objects.get(pk=upload_id, user=request.user)
    except UserClimateUpload.DoesNotExist:
        return Response({'error': 'Referenced upload not found.'}, status=404)

    saved = SavedClimateAnalysis.objects.create(
        user=request.user,
        upload=upload,
        title=request.data.get('title') or f"{upload.title} Analysis",
        chart_type=request.data.get('chart_type', 'line'),
        config=request.data.get('config', {}),
        summary_stats=request.data.get('summary_stats', {}),
    )
    return Response(SavedClimateAnalysisSerializer(saved).data, status=drf_status.HTTP_201_CREATED)


# ─────────────────────────────────────────────────────────────────
# MODULE 4: COUNTRY CLIMATE OUTLOOK & POLAR CONNECTIONS
# ─────────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_outlook_countries(request):
    return Response(COUNTRIES)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_outlook_historical(request, country_code):
    lat = request.GET.get('lat')
    lon = request.GET.get('lon')
    data = get_country_historical(country_code, lat_override=lat, lon_override=lon)
    if data.get('error'):
        return Response(data, status=404)
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_outlook_seasonal(request, country_code):
    lat = request.GET.get('lat')
    lon = request.GET.get('lon')
    data = get_country_seasonal(country_code, lat_override=lat, lon_override=lon)
    if data.get('error'):
        return Response(data, status=404)
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_outlook_projections(request, country_code):
    scenario = request.GET.get('scenario', 'ssp585')
    period = request.GET.get('period', '2050s')
    data = get_country_projections(country_code, scenario=scenario, period=period)
    if data.get('error'):
        return Response(data, status=404)
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_outlook_polar_connections(request, country_code):
    data = get_country_polar_connections(country_code)
    if data.get('error'):
        return Response(data, status=404)
    return Response(data)


@api_view(['POST', 'GET'])
@permission_classes([IsAuthenticated])
def api_outlook_report(request, country_code):
    scenario = request.data.get('scenario') if request.method == 'POST' else request.GET.get('scenario', 'ssp585')
    period = request.data.get('period') if request.method == 'POST' else request.GET.get('period', '2050s')
    pdf_bytes = generate_country_report_pdf(country_code, scenario=scenario or 'ssp585', period=period or '2050s')
    if not pdf_bytes:
        return Response({'error': 'Country not found.'}, status=404)
    resp = HttpResponse(pdf_bytes, content_type='application/pdf')
    resp['Content-Disposition'] = f'attachment; filename="PolarSphere_{country_code}_Climate_Report.pdf"'
    return resp
