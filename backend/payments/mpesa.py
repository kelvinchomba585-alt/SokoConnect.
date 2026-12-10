import requests
import re
from django.conf import settings


def get_access_token():
    url = f"{settings.MPESA_BASE_URL}/oauth/v1/generate"

    response = requests.get(
        url,
        params={'grant_type': 'client_credentials'},
        auth=(
            settings.MPESA_CONSUMER_KEY,
            settings.MPESA_CONSUMER_SECRET
        ),
        timeout=30
    )

    response.raise_for_status()

    return response.json()['access_token']

import base64
from datetime import datetime
from zoneinfo import ZoneInfo


def generate_password():
    shortcode = settings.MPESA_SHORTCODE
    passkey = settings.MPESA_PASSKEY

    timestamp = datetime.now(
        ZoneInfo('Africa/Nairobi')
    ).strftime('%Y%m%d%H%M%S')

    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode('utf-8')
    ).decode('utf-8')

    return password, timestamp

def initiate_stk_push(phone_number, amount, order_id):

    phone_number = str(phone_number).strip().replace(' ', '').replace('+', '')

    if phone_number.startswith('0'):
        phone_number = '254' + phone_number[1:]
    elif phone_number.startswith(('7', '1')):
        phone_number = '254' + phone_number

    if not re.fullmatch(r'254[17]\d{8}', phone_number):
        raise ValueError('Invalid Kenyan phone number.')

    access_token = get_access_token()

    password, timestamp = generate_password()

    if not settings.MPESA_CALLBACK_URL:
        raise ValueError("M-Pesa callback URL is not configured.")

    url = f"{settings.MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest"

    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json',
    }

    payload = {
        'BusinessShortCode': settings.MPESA_SHORTCODE,
        'Password': password,
        'Timestamp': timestamp,
        'TransactionType': 'CustomerPayBillOnline',
        'Amount': int(amount),
        'PartyA': phone_number,
        'PartyB': settings.MPESA_SHORTCODE,
        'PhoneNumber': phone_number,
        'CallBackURL': settings.MPESA_CALLBACK_URL,
        'AccountReference': f'Order{order_id}',
        'TransactionDesc': f'Payment for order {order_id}',
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()