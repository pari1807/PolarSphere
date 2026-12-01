from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Station, Route, Zone
from .serializers import StationSerializer, RouteSerializer, ZoneSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_stations_geojson(request):
    hemisphere = request.GET.get('hemisphere')
    stations = Station.objects.filter(is_active=True)
    if hemisphere:
        stations = stations.filter(hemisphere=hemisphere)

    features = []
    for s in stations:
        features.append({
            'type': 'Feature',
            'geometry': {'type': 'Point', 'coordinates': [s.longitude, s.latitude]},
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
    return Response({'type': 'FeatureCollection', 'features': features})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_stations_list(request):
    hemisphere = request.GET.get('hemisphere')
    stations = Station.objects.filter(is_active=True)
    if hemisphere:
        stations = stations.filter(hemisphere=hemisphere)
    return Response(StationSerializer(stations, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_routes(request):
    routes = Route.objects.all()
    return Response(RouteSerializer(routes, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_zones(request):
    zones = Zone.objects.all()
    return Response(ZoneSerializer(zones, many=True).data)
