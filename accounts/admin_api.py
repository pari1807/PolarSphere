from django.contrib.auth import get_user_model
from django.db.models import Count
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from research.models import Paper, Category
from events.models import Event, Registration
from community.models import Thread

User = get_user_model()

@api_view(['GET', 'POST', 'PATCH', 'DELETE'])
@permission_classes([IsAdminUser])
def admin_api(request, section='overview', item_id=None):
    if section == 'overview' and request.method == 'GET':
        return Response({'users': User.objects.count(), 'active_users': User.objects.filter(is_active=True).count(), 'papers': Paper.objects.count(), 'published_papers': Paper.objects.count(), 'communities': Thread.objects.count(), 'upcoming_events': Event.objects.filter(start_time__gte=timezone.now()).count(), 'registrations': Registration.objects.count(), 'recent_users': list(User.objects.order_by('-date_joined').values('id','username','date_joined')[:6])})
    if section == 'users' and request.method == 'GET':
        return Response(list(User.objects.order_by('-date_joined').values('id','username','email','role','is_active','is_staff','date_joined')))
    if section == 'users' and item_id and request.method == 'PATCH':
        user = User.objects.get(pk=item_id); user.is_active = bool(request.data.get('is_active', user.is_active)); user.save(update_fields=['is_active']); return Response({'id': user.id, 'is_active': user.is_active})
    if section == 'papers' and request.method == 'GET':
        return Response(list(Paper.objects.select_related('category').values('id','title','authors','year','doi','is_featured','category__name')))
    if section == 'papers' and request.method == 'POST':
        data=request.data; category=Category.objects.get(pk=data.get('category'))
        paper=Paper.objects.create(title=data['title'],slug=data['slug'],category=category,authors=data['authors'],year=data['year'],abstract=data['abstract'],plain_summary=data.get('plain_summary',data['abstract']),keywords=data.get('keywords',''),doi=data.get('doi',''))
        if request.FILES.get('pdf_file'): paper.pdf_file=request.FILES['pdf_file']; paper.save()
        return Response({'id':paper.id,'title':paper.title},status=status.HTTP_201_CREATED)
    if section == 'events' and request.method == 'GET':
        return Response(list(Event.objects.annotate(registration_count=Count('registrations')).values('id','title','start_time','end_time','venue','event_type','is_published','registration_count')))
    if section == 'events' and request.method == 'POST':
        data=request.data; event=Event.objects.create(title=data['title'],slug=data['slug'],event_type=data.get('event_type','webinar'),speaker_name=data.get('speaker_name','PolarSphere'),start_time=data['start_time'],end_time=data['end_time'],venue=data.get('venue','Virtual'),description=data['description'],is_published=bool(data.get('is_published',True)))
        return Response({'id':event.id,'title':event.title},status=status.HTTP_201_CREATED)
    if section == 'communities' and request.method == 'GET':
        return Response(list(Thread.objects.select_related('author').values('id','title','category','author__username','created_at','is_pinned','is_locked')))
    return Response({'detail':'Unsupported admin operation.'},status=400)
