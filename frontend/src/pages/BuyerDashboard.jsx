import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getBuyerOrders } from '../services/orderService'

function BuyerDashboard() {
    const navigate = useNavigate()
    const handleLogout = () => {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('userRole')

        window.dispatchEvent(new Event('authChanged'))

        navigate('/login')
    }
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const data = await getBuyerOrders()
                setOrders(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        loadOrders()
    }, [])

    return (
        <div className="buyer-dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Buyer Dashboard</h1>
                    <p>Welcome to your SokoConnect shopping space.</p>
                </div>

                <div className="dashboard-actions">
                    <Link to="/" className="add-product-btn">
                        Browse Products
                    </Link>

                    <button onClick={handleLogout} className="logout-btn">
                        Logout
                    </button>
                </div>
            </div>

            <section className="buyer-orders">
                <h2>My Orders</h2>

                {loading && <p>Loading your orders...</p>}

                {error && <p className="auth-error">{error}</p>}

                {!loading && !error && orders.length === 0 && (
                    <div className="buyer-empty-state">
                        <div className="empty-orders-icon">🛒</div>

                        <h3>No Orders Yet</h3>

                        <p>
                            You haven't placed any orders yet.
                            Start exploring fresh farm products from local farmers.
                        </p>

                        <Link to="/" className="explore-marketplace-btn">
                            Explore the Marketplace →
                        </Link>
                    </div>
                )}

                {!loading && orders.map(order => (
                    <div className="buyer-order-card" key={order.id}>
                        <h3>Order #{order.id}</h3>

                        <p>
                            Date: {new Date(order.created_at).toLocaleDateString()}
                        </p>

                        <p>
                            Delivery location: {order.delivery_location}
                        </p>

                        <div className="buyer-order-items">
                            {order.items.map(item => (
                                <div key={item.id}>
                                    <strong>{item.product_name}</strong>
                                    <p>Quantity: {item.quantity}</p>
                                    <p>
                                        Price: KSh {Number(item.unit_price).toLocaleString()}
                                    </p>
                                    <p>Status: {item.status}</p>
                                </div>
                            ))}
                        </div>

                        <h3>
                            Total: KSh {Number(order.total_price).toLocaleString()}
                        </h3>
                    </div>
                ))}
            </section>
        </div>
    )
}

export default BuyerDashboard