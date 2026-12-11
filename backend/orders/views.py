from django.db import transaction
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework import generics


from products.models import Product
from .models import Order, OrderItem
from .serializers import OrderSerializer


class CreateOrderView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        items = request.data.get('items', [])
        delivery_location = request.data.get('delivery_location')
        phone_number = request.data.get('phone_number')
        customer_name = request.data.get('customer_name')
        customer_email = request.data.get('customer_email')

        if not items:
            raise ValidationError("Your cart is empty.")

        if not all([
            customer_name,
            customer_email,
            delivery_location,
            phone_number
        ]):
            raise ValidationError(
                "All customer and delivery details are required."
            )

        order_products = []
        seen_products = set()

        for item in items:
            product_id = item.get('product')
            quantity = item.get('quantity')

            if not isinstance(quantity, int) or isinstance(quantity, bool) or quantity <= 0:
                raise ValidationError("Invalid product quantity.")

            if product_id in seen_products:
                raise ValidationError("Duplicate products are not allowed.")

            seen_products.add(product_id)

            try:
                product = Product.objects.select_for_update().get(
                    id=product_id
                )
            except Product.DoesNotExist:
                raise ValidationError("A selected product does not exist.")

            if product.stock < quantity:
                raise ValidationError(
                    f"Not enough stock for {product.name}."
                )

            order_products.append((product, quantity))

        order = Order.objects.create(
            customer=request.user,
            customer_name=request.data.get('customer_name'),
            customer_email=request.data.get('customer_email'),
            delivery_location=delivery_location,
            phone_number=phone_number
        )

        for product, quantity in order_products:
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                unit_price=product.price
            )

            product.stock -= quantity
            product.save(update_fields=['stock'])

        serializer = OrderSerializer(order)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

class BuyerOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(
            customer=request.user
        ).order_by('-created_at')

        serializer = OrderSerializer(orders, many=True)

        return Response(serializer.data)

class FarmerOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(
            items__product__owner=request.user
        ).distinct().order_by('-created_at')

        farmer_orders = []

        for order in orders:
            items = order.items.filter(
                product__owner=request.user
            )

            farmer_orders.append({
                'id': order.id,
                'customer_name': order.customer_name,
                'customer_email': order.customer_email,
                'phone_number': order.phone_number,
                'delivery_location': order.delivery_location,
                'created_at': order.created_at,
                'items': [
                    {
                        'id': item.id,
                        'product_name': item.product.name,
                        'quantity': item.quantity,
                        'unit_price': item.unit_price,
                        'subtotal': item.subtotal,
                        'status': item.status,
                    }
                    for item in items
                ]
            })

        return Response(farmer_orders)

class UpdateOrderItemStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, item_id):
        try:
            item = OrderItem.objects.get(
                id=item_id,
                product__owner=request.user
            )
        except OrderItem.DoesNotExist:
            return Response(
                {'error': 'Order item not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get('status')

        valid_statuses = [
            choice[0] for choice in OrderItem.STATUS_CHOICES
        ]

        if new_status not in valid_statuses:
            return Response(
                {'error': 'Invalid order status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        item.status = new_status
        item.save(update_fields=['status'])

        return Response({
            'message': 'Order status updated successfully.',
            'status': item.status
        })