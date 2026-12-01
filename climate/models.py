from django.db import models
from django.conf import settings


class SeaIceReading(models.Model):
    HEMISPHERES = [
        ('north', 'Arctic (Northern Hemisphere)'),
        ('south', 'Antarctic (Southern Hemisphere)'),
    ]
    hemisphere = models.CharField(max_length=10, choices=HEMISPHERES)
    date = models.DateField()
    extent_million_sq_km = models.FloatField(help_text="Sea ice extent in million square kilometers")
    area_million_sq_km = models.FloatField(blank=True, null=True)
    anomaly_percent = models.FloatField(default=0.0)
    source = models.CharField(max_length=120, default='NSIDC / NASA EarthData')

    class Meta:
        unique_together = ('hemisphere', 'date')
        ordering = ['-date']

    def __str__(self):
        return f"{self.get_hemisphere_display()} - {self.date}: {self.extent_million_sq_km}M km²"

class TemperatureReading(models.Model):
    REGION_CHOICES = [
        ('arctic', 'Arctic Circle (66.5°N+)'),
        ('antarctic', 'Antarctic Continent (60°S+)'),
        ('global', 'Global Average Anomaly'),
    ]
    region = models.CharField(max_length=20, choices=REGION_CHOICES)
    year = models.IntegerField()
    month = models.IntegerField(default=0, help_text="0 for annual average, 1-12 for monthly")
    anomaly_celsius = models.FloatField(help_text="Temperature deviation relative to baseline (1981-2010)")
    source = models.CharField(max_length=120, default='NOAA Climate.gov / ERA5')

    class Meta:
        ordering = ['-year', '-month']

    def __str__(self):
        return f"{self.region.title()} ({self.year}) {self.anomaly_celsius:+.2f}°C"

class DataSourceLog(models.Model):
    dataset_name = models.CharField(max_length=150)
    provider = models.CharField(max_length=150)
    last_updated = models.DateTimeField(auto_now=True)
    status = models.CharField(max_length=50, default='Operational')
    record_count = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.dataset_name} ({self.provider}) - {self.last_updated.strftime('%Y-%m-%d %H:%M')}"


class ClimateDataset(models.Model):
    """Catalogue of authentic global & polar climate datasets."""
    DATASET_TYPES = [
        ('observation', 'Direct Observation'),
        ('reanalysis', 'Reanalysis'),
        ('seasonal_forecast', 'Seasonal Forecast'),
        ('climate_projection', 'Long-Term Climate Projection'),
    ]

    title = models.CharField(max_length=250)
    slug = models.SlugField(max_length=280, unique=True)
    provider = models.CharField(max_length=200)
    dataset_type = models.CharField(max_length=30, choices=DATASET_TYPES, default='observation')
    description = models.TextField()
    variables_available = models.JSONField(default=list, blank=True)
    geographic_coverage = models.CharField(max_length=250)
    temporal_coverage = models.CharField(max_length=200)
    spatial_resolution = models.CharField(max_length=150)
    temporal_resolution = models.CharField(max_length=150)
    file_formats = models.CharField(max_length=150)
    license_info = models.CharField(max_length=250)
    attribution_text = models.TextField(blank=True, default='')
    official_url = models.URLField(max_length=500)
    documentation_url = models.URLField(max_length=500, blank=True, default='')
    sample_download_url = models.URLField(max_length=500, blank=True, default='')
    secondary_sample_url = models.URLField(max_length=500, blank=True, default='')
    requires_auth_or_catalogue = models.BooleanField(default=False)
    access_procedure = models.TextField(blank=True, default='')
    doi = models.CharField(max_length=150, blank=True, default='')
    last_verified_date = models.DateField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.title} ({self.provider})"


class UserClimateUpload(models.Model):
    """Private user-uploaded climate dataset in Climate Data Lab."""
    FORMATS = [
        ('csv', 'CSV'),
        ('xlsx', 'Excel (XLSX)'),
        ('netcdf', 'NetCDF (.nc)'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='climate_uploads')
    title = models.CharField(max_length=250)
    original_filename = models.CharField(max_length=255)
    file = models.FileField(upload_to='climate_lab/%Y/%m/')
    file_format = models.CharField(max_length=20, choices=FORMATS)
    file_size_bytes = models.BigIntegerField(default=0)
    row_count = models.PositiveIntegerField(default=0)
    col_count = models.PositiveIntegerField(default=0)
    columns_metadata = models.JSONField(default=list, blank=True)
    date_range_start = models.CharField(max_length=40, blank=True, default='')
    date_range_end = models.CharField(max_length=40, blank=True, default='')
    detected_preset = models.CharField(max_length=80, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.user.username})"


class SavedClimateAnalysis(models.Model):
    """Saved chart & statistical analysis configuration in Climate Data Lab."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='saved_climate_analyses')
    upload = models.ForeignKey(UserClimateUpload, on_delete=models.CASCADE, related_name='analyses')
    title = models.CharField(max_length=250)
    chart_type = models.CharField(max_length=30, default='line')
    config = models.JSONField(default=dict)
    summary_stats = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.user.username})"
