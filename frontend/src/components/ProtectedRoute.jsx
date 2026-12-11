import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {
    const token = localStorage.getItem('accessToken')
    const role = localStorage.getItem('userRole')

    if (!token) {
        return <Navigate to="/login" replace />
    }

    if (allowedRole && role !== allowedRole) {
        if (role === 'buyer') {
            return <Navigate to="/buyer-dashboard" replace />
        }

        if (role === 'farmer') {
            return <Navigate to="/farmer-dashboard" replace />
        }

        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedRoute