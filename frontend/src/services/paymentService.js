const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/payments/`;

export const initiateMpesaPayment = async (orderId, phoneNumber) => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}initiate/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            order_id: orderId,
            phone_number: phoneNumber,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || data.detail || 'Failed to initiate M-Pesa payment.'
        );
    }

    return data;
};

export const getPaymentStatus = async (paymentId) => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(
        `${API_URL}status/${paymentId}/`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || 'Failed to check payment status.'
        );
    }

    return data;
};