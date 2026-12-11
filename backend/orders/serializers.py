from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'quantity',
            'unit_price',
            'subtotal',
            'status',
        ]
        read_only_fields = ['id', 'unit_price', 'subtotal']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    # customer_name = serializers.CharField(
    #     source='customer.username',
    #     read_only=True
    # )

    total_price = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Order
        fields = [
            'id',
            'customer',
            'customer_name',
            'customer_email',
            'items',
            'delivery_location',
            'phone_number',
            'status',
            'total_price',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'customer',
            'customer_name',
            'customer_email',
            'status',
            'total_price',
            'created_at',
        ]