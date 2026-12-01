from rest_framework import serializers
from .models import (
    SeaIceReading, TemperatureReading, DataSourceLog,
    ClimateDataset, UserClimateUpload, SavedClimateAnalysis,
)


class ClimateDatasetSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_dataset_type_display', read_only=True)

    class Meta:
        model = ClimateDataset
        fields = [
            'id', 'title', 'slug', 'provider', 'dataset_type', 'type_display',
            'description', 'variables_available', 'geographic_coverage',
            'temporal_coverage', 'spatial_resolution', 'temporal_resolution',
            'file_formats', 'license_info', 'attribution_text',
            'official_url', 'documentation_url', 'sample_download_url',
            'secondary_sample_url', 'requires_auth_or_catalogue', 'access_procedure',
            'doi', 'last_verified_date', 'is_active', 'is_featured',
        ]


class UserClimateUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserClimateUpload
        fields = [
            'id', 'title', 'original_filename', 'file_format',
            'file_size_bytes', 'row_count', 'col_count',
            'columns_metadata', 'date_range_start', 'date_range_end',
            'detected_preset', 'created_at',
        ]


class SavedClimateAnalysisSerializer(serializers.ModelSerializer):
    upload_title = serializers.CharField(source='upload.title', read_only=True)

    class Meta:
        model = SavedClimateAnalysis
        fields = [
            'id', 'upload', 'upload_title', 'title',
            'chart_type', 'config', 'summary_stats', 'created_at',
        ]


class SeaIceReadingSerializer(serializers.ModelSerializer):
    hemisphere_display = serializers.CharField(source='get_hemisphere_display', read_only=True)

    class Meta:
        model = SeaIceReading
        fields = [
            'id', 'hemisphere', 'hemisphere_display', 'date',
            'extent_million_sq_km', 'area_million_sq_km',
            'anomaly_percent', 'source',
        ]


class TemperatureReadingSerializer(serializers.ModelSerializer):
    region_display = serializers.CharField(source='get_region_display', read_only=True)

    class Meta:
        model = TemperatureReading
        fields = [
            'id', 'region', 'region_display', 'year', 'month',
            'anomaly_celsius', 'source',
        ]


class DataSourceLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = DataSourceLog
        fields = '__all__'


class ClimateOverviewSerializer(serializers.Serializer):
    """Summary stats for the climate dashboard hero cards."""
    arctic_ice_extent = serializers.FloatField()
    arctic_ice_date = serializers.DateField()
    arctic_ice_anomaly = serializers.FloatField()
    antarctic_ice_extent = serializers.FloatField()
    antarctic_ice_date = serializers.DateField()
    antarctic_ice_anomaly = serializers.FloatField()
    latest_temp_anomaly = serializers.FloatField()
    latest_temp_year = serializers.IntegerField()
    latest_temp_region = serializers.CharField()
    data_sources_count = serializers.IntegerField()
