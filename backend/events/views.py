from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import Event, Registration

def events_list_view(request):
    upcoming_events = Event.objects.filter(is_published=True).order_by('start_time')
    context = {
        'upcoming_events': upcoming_events
    }
    return render(request, 'events/list.html', context)

def event_detail_view(request, event_id):
    event = get_object_or_404(Event, pk=event_id)
    is_registered = False
    if request.user.is_authenticated:
        is_registered = Registration.objects.filter(user=request.user, event=event).exists()

    context = {
        'event': event,
        'is_registered': is_registered
    }
    return render(request, 'events/detail.html', context)

@login_required
def register_for_event(request, event_id):
    event = get_object_or_404(Event, pk=event_id)
    reg, created = Registration.objects.get_or_create(user=request.user, event=event)
    if created:
        messages.success(request, f'Successfully registered for {event.title}! A confirmation has been added to your dashboard.')
    else:
        messages.info(request, 'You are already registered for this symposium.')
    return redirect('event_detail', event_id=event.id)
