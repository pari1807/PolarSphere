from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status as drf_status
from .models import Event, Registration
from .serializers import EventListSerializer, EventDetailSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def api_events(request):
    events = Event.objects.filter(is_published=True)
    event_type = request.GET.get('type')
    if event_type:
        events = events.filter(event_type=event_type)
    return Response(EventListSerializer(events, many=True, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_event_detail(request, event_id):
    try:
        event = Event.objects.get(pk=event_id, is_published=True)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found.'}, status=404)
    return Response(EventDetailSerializer(event, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_register_event(request, event_id):
    try:
        event = Event.objects.get(pk=event_id, is_published=True)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found.'}, status=404)

    reg, created = Registration.objects.get_or_create(user=request.user, event=event)
    if not created:
        return Response({'message': 'Already registered.', 'registered': True})
    return Response({'message': 'Registered successfully.', 'registered': True}, status=drf_status.HTTP_201_CREATED)
