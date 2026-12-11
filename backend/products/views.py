from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission

from .models import Product
from .serializers import ProductSerializer
from accounts.models import UserProfile

class IsFarmerOrReadOnly(BasePermission):

    def has_permission(self, request, view):
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True

        if not request.user or not request.user.is_authenticated:
            return False

        profile, created = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={'role': 'farmer'}
        )

        return profile.role == 'farmer'
    
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = [IsFarmerOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def get_queryset(self):
        return Product.objects.all().order_by('-created_at')

    def get_object(self):
        obj = super().get_object()

        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            if obj.owner != self.request.user:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied(
                    "You can only manage your own products."
                )
        return obj
    @action(
        detail=False,
        methods=['get'],
        permission_classes=[IsAuthenticated],
        url_path='my-products'
    )
    def my_products(self, request):
        products = Product.objects.filter(
            owner=request.user
        ).order_by('-created_at')

        serializer = self.get_serializer(products, many=True)

        return Response(serializer.data)

