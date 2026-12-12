const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/auth/`;

// Register a new farmer
export const registerFarmer = async (farmerData) => {
    const response = await fetch(`${API_URL}register/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(farmerData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(JSON.stringify(data));
    }

    return data;
};

// Login an existing farmer
export const loginFarmer = async (credentials) => {
    const response = await fetch(`${API_URL}login/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error('Invalid username or password.');
    }

    localStorage.setItem('accessToken', data.access);
    localStorage.setItem('refreshToken', data.refresh);

    window.dispatchEvent(new Event('authChanged'));

    return data;
};

export const getFarmerProfile = async () => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}profile/`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Failed to load farmer profile');
    }

    return await response.json();
};


export const updateFarmerProfile = async (profileData) => {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}profile/`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
    });

    if (!response.ok) {
        throw new Error('Failed to update farmer profile');
    }

    return await response.json();
};

// Refresh an expired access token
export const refreshAccessToken = async () => {
    const refresh = localStorage.getItem('refreshToken');

    if (!refresh) {
        throw new Error('No refresh token found. Please log in again.');
    }

    const response = await fetch(`${API_URL}token/refresh/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh }),
    });

    const data = await response.json();

    if (!response.ok) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.dispatchEvent(new Event('authChanged'));
        throw new Error('Session expired. Please log in again.');
    }

    localStorage.setItem('accessToken', data.access);

    return data.access;
};