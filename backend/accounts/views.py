from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated

from .serializers import ProfileSerializer, RegisterSerializer
from .models import UserProfile


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        UserProfile.objects.get_or_create(
            user=self.request.user,
            defaults={'role': 'farmer'}
        )

        return self.request.user
    
#     What this does
# - Accepts registration requests from React.
# - Allows visitors who aren't logged in to register.
# - Uses our RegisterSerializer to create accounts.