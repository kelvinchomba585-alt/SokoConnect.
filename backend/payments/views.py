from decimal import Decimal

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from django.db import transaction

from orders.models import Order
from .models import Payment
from .mpesa import initiate_stk_push


class InitiatePaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        order_id = request.data.get('order_id')
        phone_number = request.data.get('phone_number')

        if not order_id or not phone_number:
            return Response(
                {'error': 'Order ID and phone number are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            order = Order.objects.get(
                id=order_id,
                customer=request.user
            )
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        amount = order.total_price

        if amount <= 0 or amount != amount.to_integral_value():
            return Response(
                {'error': 'Order total must be a positive whole number of KSh.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        existing_payment = Payment.objects.filter(
            order=order,
            status__in=['Pending', 'Successful']
        ).first()

        if existing_payment:
            return Response(
                {'error': 'A payment has already been initiated for this order.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment = Payment.objects.create(
            order=order,
            customer=request.user,
            phone_number=phone_number,
            amount=amount
        )

        try:
            result = initiate_stk_push(
                phone_number,
                int(amount),
                order.id
            )

            payment.checkout_request_id = result.get(
                'CheckoutRequestID'
            )

            payment.merchant_request_id = result.get(
                'MerchantRequestID'
            )

            payment.result_description = result.get(
                'ResponseDescription',
                ''
            )

            payment.save()

            return Response(
                {
                    'message': 'STK Push request sent successfully.',
                    'payment_id': payment.id,
                    'response': result
                },
                status=status.HTTP_200_OK
            )

        except Exception as error:
            payment.status = 'Failed'
            payment.result_description = str(error)
            payment.save()

            return Response(
                {'error': 'Unable to initiate M-Pesa payment.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class MpesaCallbackView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        callback_data = request.data

        stk_callback = (
            callback_data
            .get('Body', {})
            .get('stkCallback', {})
        )

        checkout_request_id = stk_callback.get(
            'CheckoutRequestID'
        )

        result_code = stk_callback.get('ResultCode')
        result_description = stk_callback.get('ResultDesc', '')

        if not checkout_request_id or result_code is None:
            return Response(
                {'error': 'Invalid callback data.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                payment = Payment.objects.select_for_update().get(
                    checkout_request_id=checkout_request_id
                )

                if payment.status != 'Pending':
                    return Response({
                        'ResultCode': 0,
                        'ResultDesc': 'Accepted'
                    })

                if result_code == 0:
                    metadata = stk_callback.get(
                        'CallbackMetadata', {}
                    ).get('Item', [])

                    transaction_details = {
                        item.get('Name'): item.get('Value')
                        for item in metadata
                    }

                    receipt_number = transaction_details.get(
                        'MpesaReceiptNumber'
                    )

                    paid_amount = transaction_details.get('Amount')

                    if not receipt_number or paid_amount is None:
                        return Response({
                            'ResultCode': 0,
                            'ResultDesc': 'Payment details incomplete'
                        })

                    if Decimal(str(paid_amount)) != payment.amount:
                        return Response({
                            'ResultCode': 0,
                            'ResultDesc': 'Payment amount mismatch'
                        })

                    payment.status = 'Successful'
                    payment.mpesa_receipt_number = receipt_number

                    order = Order.objects.select_for_update().get(
                        id=payment.order_id
                    )

                    order.status = 'Confirmed'
                    order.save(update_fields=['status'])

                    order.items.update(status='Confirmed')

                else:
                    payment.status = 'Failed'

                payment.result_description = result_description

                payment.save()

        except Payment.DoesNotExist:
            return Response(
                {'error': 'Payment not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            'ResultCode': 0,
            'ResultDesc': 'Accepted'
        })
class PaymentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, payment_id):
        try:
            payment = Payment.objects.get(
                id=payment_id,
                customer=request.user
            )
        except Payment.DoesNotExist:
            return Response(
                {'error': 'Payment not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            'payment_id': payment.id,
            'order_id': payment.order.id,
            'amount': payment.amount,
            'status': payment.status,
            'receipt_number': payment.mpesa_receipt_number,
            'description': payment.result_description,
        })