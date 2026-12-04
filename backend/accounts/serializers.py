from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User


class UserPublicSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'role', 'role_display', 'institution',
            'country', 'bio', 'is_public_profile', 'profile_image',
        ]


class UserProfileSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    bookmarks_count = serializers.SerializerMethodField()
    registrations_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'role', 'role_display',
            'institution', 'country', 'interests', 'bio',
            'is_public_profile', 'newsletter_subscribed',
            'profile_image', 'bookmarks_count', 'registrations_count',
            'date_joined', 'last_login', 'is_staff', 'is_superuser', 'is_active',
        ]
        read_only_fields = [
            'id', 'username', 'email', 'date_joined', 'last_login',
            'is_staff', 'is_superuser', 'is_active',
        ]

    def get_bookmarks_count(self, obj):
        return getattr(obj, '_bookmarks_count', None) if hasattr(obj, '_bookmarks_count') else obj.bookmarks.count()

    def get_registrations_count(self, obj):
        return getattr(obj, '_registrations_count', None) if hasattr(obj, '_registrations_count') else obj.event_registrations.count()


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)
    role = serializers.ChoiceField(choices=User.ROLE_CHOICES, default='public')
    institution = serializers.CharField(max_length=200, required=False, default='')
    country = serializers.CharField(max_length=100, required=False, default='')

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('Username already exists.')
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already registered.')
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(username=data['username'], password=data['password'])
        if not user:
            # Try email
            try:
                user_obj = User.objects.get(email=data['username'])
                user = authenticate(username=user_obj.username, password=data['password'])
            except User.DoesNotExist:
                user = None
        if not user:
            raise serializers.ValidationError('Invalid credentials.')
        data['user'] = user
        return data
