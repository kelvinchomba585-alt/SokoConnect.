from decimal import Decimal

from django.test import TestCase
from rest_framework.test import APIClient

from django.contrib.auth.models import User
from orders.models import Order, OrderItem
from products.models import Product
from payments.models import Payment


class MpesaCallbackTests(TestCase):

    def setUp(self):
        self.client = APIClient()

        self.user = User.objects.create_user(
            username='testbuyer',
            password='testpassword123'
        )

        self.product = Product.objects.create(
            name='Test Maize',
            description='Quality dry maize',
            category='Cereals & Grains',
            price=Decimal('120.00'),
            stock=20,
            unit='kg',
            owner=self.user
        )

        self.order = Order.objects.create(
            customer=self.user,
            customer_name='Test Buyer',
            customer_email='buyer@example.com',
            delivery_location='Kagumo, Kirinyaga',
            phone_number='0712345678'
        )

        self.order_item = OrderItem.objects.create(
            order=self.order,
            product=self.product,
            quantity=2,
            unit_price=Decimal('120.00')
        )

        self.payment = Payment.objects.create(
            order=self.order,
            customer=self.user,
            phone_number='0712345678',
            amount=Decimal('240.00'),
            checkout_request_id='TEST_CHECKOUT_123'
        )

        self.callback_url = '/api/payments/callback/'

    def create_callback(self, result_code=0, amount=240):
        return {
            'Body': {
                'stkCallback': {
                    'CheckoutRequestID': 'TEST_CHECKOUT_123',
                    'ResultCode': result_code,
                    'ResultDesc': 'Test payment result',
                    'CallbackMetadata': {
                        'Item': [
                            {
                                'Name': 'Amount',
                                'Value': amount
                            },
                            {
                                'Name': 'MpesaReceiptNumber',
                                'Value': 'TEST123456'
                            }
                        ]
                    }
                }
            }
        }

    def test_successful_payment_confirms_order(self):
        response = self.client.post(
            self.callback_url,
            self.create_callback(),
            format='json'
        )

        self.payment.refresh_from_db()
        self.order.refresh_from_db()
        self.order_item.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, 'Successful')
        self.assertEqual(
            self.payment.mpesa_receipt_number,
            'TEST123456'
        )
        self.assertEqual(self.order.status, 'Confirmed')
        self.assertEqual(self.order_item.status, 'Confirmed')

    def test_failed_payment_does_not_confirm_order(self):
        response = self.client.post(
            self.callback_url,
            self.create_callback(result_code=1032),
            format='json'
        )

        self.payment.refresh_from_db()
        self.order.refresh_from_db()
        self.order_item.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, 'Failed')
        self.assertEqual(self.order.status, 'Pending')
        self.assertEqual(self.order_item.status, 'Pending')

    def test_duplicate_callback_does_not_process_payment_twice(self):
        callback = self.create_callback()

        self.client.post(
            self.callback_url,
            callback,
            format='json'
        )

        self.client.post(
            self.callback_url,
            callback,
            format='json'
        )

        self.payment.refresh_from_db()
        self.order.refresh_from_db()

        self.assertEqual(self.payment.status, 'Successful')
        self.assertEqual(
            self.payment.mpesa_receipt_number,
            'TEST123456'
        )
        self.assertEqual(self.order.status, 'Confirmed')

    def test_incorrect_amount_does_not_confirm_order(self):
        response = self.client.post(
            self.callback_url,
            self.create_callback(amount=100),
            format='json'
        )

        self.payment.refresh_from_db()
        self.order.refresh_from_db()
        self.order_item.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, 'Pending')
        self.assertEqual(self.order.status, 'Pending')
        self.assertEqual(self.order_item.status, 'Pending')