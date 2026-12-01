from django.shortcuts import render, redirect
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import User
from research.models import Bookmark
from events.models import Registration

def register_view(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        email = request.POST.get('email')
        password = request.POST.get('password')
        role = request.POST.get('role', 'public')
        institution = request.POST.get('institution', '')
        country = request.POST.get('country', '')
        interests = request.POST.getlist('interests')

        if User.objects.filter(username=username).exists():
            messages.error(request, 'Username already exists.')
            return render(request, 'accounts/register.html', {'role_choices': User.ROLE_CHOICES})

        if User.objects.filter(email=email).exists():
            messages.error(request, 'Email already registered.')
            return render(request, 'accounts/register.html', {'role_choices': User.ROLE_CHOICES})

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            role=role,
            institution=institution,
            country=country,
            interests=interests
        )
        login(request, user)
        messages.success(request, f'Welcome to PolarSphere, {user.username}!')
        return redirect('user_dashboard')

    return render(request, 'accounts/register.html', {'role_choices': User.ROLE_CHOICES})

def login_view(request):
    if request.method == 'POST':
        username_or_email = request.POST.get('username')
        password = request.POST.get('password')
        
        user = authenticate(request, username=username_or_email, password=password)
        if not user:
            # Check by email
            try:
                user_obj = User.objects.get(email=username_or_email)
                user = authenticate(request, username=user_obj.username, password=password)
            except User.DoesNotExist:
                user = None

        if user:
            login(request, user)
            next_url = request.GET.get('next', 'user_dashboard')
            return redirect(next_url)
        else:
            messages.error(request, 'Invalid username/email or password.')

    return render(request, 'accounts/login.html')

def logout_view(request):
    logout(request)
    messages.info(request, 'You have signed out.')
    return redirect('landing')

@login_required
def dashboard_view(request):
    user = request.user
    bookmarks = Bookmark.objects.filter(user=user).select_related('paper', 'paper__category')[:6]
    registrations = Registration.objects.filter(user=user).select_related('event')[:4]
    
    context = {
        'user': user,
        'bookmarks': bookmarks,
        'registrations': registrations,
        'bookmarks_count': Bookmark.objects.filter(user=user).count(),
        'registrations_count': Registration.objects.filter(user=user).count(),
    }
    return render(request, 'accounts/dashboard.html', context)

@login_required
def profile_view(request):
    if request.method == 'POST':
        request.user.institution = request.POST.get('institution', '')
        request.user.country = request.POST.get('country', '')
        request.user.role = request.POST.get('role', request.user.role)
        request.user.bio = request.POST.get('bio', '')
        request.user.newsletter_subscribed = 'newsletter_subscribed' in request.POST
        request.user.save()
        messages.success(request, 'Your profile has been updated.')
        return redirect('profile')

    return render(request, 'accounts/profile.html', {'role_choices': User.ROLE_CHOICES})
