from rest_framework import serializers
from .models import SeaIceReading, TemperatureReading, DataSourceLog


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
