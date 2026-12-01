from rest_framework import serializers
from .models import Station, Route, Zone


class StationSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_station_type_display', read_only=True)
    hemisphere_display = serializers.CharField(source='get_hemisphere_display', read_only=True)

    class Meta:
        model = Station
        fields = [
            'id', 'name', 'station_type', 'type_display',
            'hemisphere', 'hemisphere_display', 'operator_country',
            'established_year', 'latitude', 'longitude', 'elevation_m',
            'description', 'scientific_focus', 'photo',
            'current_temp_c', 'wind_speed_kmh', 'is_active',
        ]


class StationGeoJSONSerializer(serializers.Serializer):
    """Outputs stations in GeoJSON FeatureCollection format."""
    def to_representation(self, queryset):
        features = []
        for s in queryset:
            features.append({
                'type': 'Feature',
                'geometry': {
                    'type': 'Point',
                    'coordinates': [s.longitude, s.latitude],
                },
                'properties': {
                    'id': s.id,
                    'name': s.name,
                    'type': s.station_type,
                    'type_display': s.get_station_type_display(),
                    'hemisphere': s.hemisphere,
                    'country': s.operator_country,
                    'established': s.established_year,
                    'focus': s.scientific_focus,
                    'temp': s.current_temp_c,
                    'wind': s.wind_speed_kmh,
                    'description': s.description,
                    'elevation': s.elevation_m,
                },
            })
        return {'type': 'FeatureCollection', 'features': features}


class RouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Route
        fields = '__all__'


class ZoneSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_zone_type_display', read_only=True)

    class Meta:
        model = Zone
        fields = '__all__'
