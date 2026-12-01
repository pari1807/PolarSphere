from django.contrib import admin
from .models import SeaIceReading, TemperatureReading, DataSourceLog, ClimateDataset, UserClimateUpload, SavedClimateAnalysis


@admin.register(ClimateDataset)
class ClimateDatasetAdmin(admin.ModelAdmin):
    list_display = ('title', 'provider', 'dataset_type', 'is_active', 'requires_auth_or_catalogue')
    list_filter = ('dataset_type', 'is_active', 'requires_auth_or_catalogue')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(UserClimateUpload)
class UserClimateUploadAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'file_format', 'row_count', 'col_count', 'created_at')


@admin.register(SavedClimateAnalysis)
class SavedClimateAnalysisAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'chart_type', 'created_at')


@admin.register(SeaIceReading)
class SeaIceReadingAdmin(admin.ModelAdmin):
    list_display = ('hemisphere', 'date', 'extent_million_sq_km', 'anomaly_percent', 'source')
    list_filter = ('hemisphere', 'source')
    date_hierarchy = 'date'


@admin.register(TemperatureReading)
class TemperatureReadingAdmin(admin.ModelAdmin):
    list_display = ('region', 'year', 'month', 'anomaly_celsius', 'source')
    list_filter = ('region', 'source')
    search_fields = ('year', 'source')


@admin.register(DataSourceLog)
class DataSourceLogAdmin(admin.ModelAdmin):
    list_display = ('dataset_name', 'provider', 'status', 'record_count', 'last_updated')
    list_filter = ('provider', 'status')
