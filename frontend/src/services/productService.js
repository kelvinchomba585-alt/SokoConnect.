import { refreshAccessToken } from './authService';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/products/`;

export const getProducts = async () => {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error('Failed to fetch products');
    }

    return await response.json();
};

export const addProduct = async (product) => {
    const formData = new FormData();

    Object.entries(product).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            formData.append(key, value);
        }
    });

    let token = localStorage.getItem('accessToken');

    let response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    // If access token has expired, refresh it and retry
    if (response.status === 401) {
        token = await refreshAccessToken();

        response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });
    }

    if (!response.ok) {
        const errorData = await response.json();
        console.error('Product upload error:', errorData);
        throw new Error('Failed to add product');
    }

    const newProduct = await response.json();

    window.dispatchEvent(new Event('productsUpdated'));

    return newProduct;
};
export const updateProduct = async (id, product) => {
    const formData = new FormData();

    Object.entries(product).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            formData.append(key, value);
        }
    });

    let token = localStorage.getItem('accessToken');

    let response = await fetch(`${API_URL}${id}/`, {
        method: 'PATCH',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    // Refresh expired access token and retry
    if (response.status === 401) {
        token = await refreshAccessToken();

        response = await fetch(`${API_URL}${id}/`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });
    }

    if (!response.ok) {
        const errorData = await response.json();
        console.error('Product update error:', errorData);
        throw new Error('Failed to update product');
    }

    const updatedProduct = await response.json();

    window.dispatchEvent(new Event('productsUpdated'));

    return updatedProduct;
};
export const deleteProduct = async (id) => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Failed to delete product');
    }

    window.dispatchEvent(new Event('productsUpdated'));

    return true;
};

// Fetch products belonging to the logged-in farmer
export const getMyProducts = async () => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}my-products/`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch your products');
    }

    return await response.json();
};