from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(write_only=True, required=True)

    role = serializers.ChoiceField(
        choices=UserProfile.ROLE_CHOICES,
        default='farmer',
        write_only=True
    )

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'role']

    def create(self, validated_data):
        role = validated_data.pop('role', 'farmer')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )

        UserProfile.objects.create(
            user=user,
            role=role
        )

        return user


class ProfileSerializer(serializers.ModelSerializer):

    role = serializers.CharField(
        source='profile.role',
        read_only=True
    )

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']

#     What this does
# - Collects the farmer's username.
# - Collects their email address.
# - Collects their password.
# - Creates a Django user account.
# - Hashes the password securely instead of storing it as plain text.