from django.urls import path
from .views import (
    CreateOrderView,
    FarmerOrdersView,
    BuyerOrdersView,
    UpdateOrderItemStatusView
)

urlpatterns = [
    path('create/', CreateOrderView.as_view(), name='create-order'),

    path('farmer/', FarmerOrdersView.as_view(), name='farmer-orders'),

    path('buyer/', BuyerOrdersView.as_view(), name='buyer-orders'),
    
    path(
        'items/<int:item_id>/status/',
        UpdateOrderItemStatusView.as_view(),
        name='update-order-status'
    ),
]