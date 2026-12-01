from django.shortcuts import render
from django.http import JsonResponse
from .models import Station, Route, Zone

def observatory_map_view(request):
    stations = Station.objects.filter(is_active=True)
    stations_count = stations.count()
    routes_count = Route.objects.count()
    zones_count = Zone.objects.count()

    context = {
        'stations': stations,
        'stations_count': stations_count,
        'routes_count': routes_count,
        'zones_count': zones_count,
    }
    return render(request, 'observatory/map.html', context)

def api_stations_geojson(request):
    stations = Station.objects.filter(is_active=True)
    features = []
    for s in stations:
        features.append({
            'type': 'Feature',
            'geometry': {
                'type': 'Point',
                'coordinates': [s.longitude, s.latitude]
            },
            'properties': {
                'id': s.id,
                'name': s.name,
                'type': s.station_type,
                'type_display': s.get_station_type_display(),
                'country': s.operator_country,
                'focus': s.scientific_focus,
                'temp': s.current_temp_c,
                'description': s.description,
            }
        })
    return JsonResponse({'type': 'FeatureCollection', 'features': features})
