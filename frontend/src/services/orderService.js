const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/orders/`;

export const createOrder = async (orderData) => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}create/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            JSON.stringify(data)
        );
    }

    return data;
};

export const getFarmerOrders = async () => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}farmer/`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error('Failed to load farmer orders.');
    }

    return data;
};


export const updateOrderItemStatus = async (itemId, newStatus) => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}items/${itemId}/status/`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error('Failed to update order status.');
    }

    return data;
};

export const getBuyerOrders = async () => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}buyer/`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error('Failed to load your orders.');
    }

    return data;
};