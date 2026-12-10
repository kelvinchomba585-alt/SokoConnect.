import { useEffect, useState } from 'react'
import {
    getFarmerOrders,
    updateOrderItemStatus
} from '../services/orderService'

function FarmerOrders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const data = await getFarmerOrders()
                setOrders(data)
            } catch (error) {
                console.error('Unable to load orders:', error)
                setError('Unable to load orders. Please try again.')
            } finally {
                setLoading(false)
            }
        }

        loadOrders()
    }, [])

    const handleStatusChange = async (itemId, newStatus) => {
        try {
            await updateOrderItemStatus(itemId, newStatus)

            setOrders((previousOrders) =>
                previousOrders.map((order) => ({
                    ...order,
                    items: order.items.map((item) =>
                        item.id === itemId
                            ? { ...item, status: newStatus }
                            : item
                    )
                }))
            )
        } catch (error) {
            console.error('Unable to update order status:', error)
            alert('Unable to update order status. Please try again.')
        }
    }

    if (loading) {
        return <p>Loading orders...</p>
    }

    if (error) {
        return <p>{error}</p>
    }

    return (
        <section className="farmer-orders">
            <h2>Customer Orders</h2>

            {orders.length === 0 ? (
                <p>You have not received any orders yet.</p>
            ) : (
                orders.map((order) => (
                    <div className="farmer-order-card" key={order.id}>
                        <h3>Order #{order.id}</h3>

                        <p>
                            <strong>Customer:</strong> {order.customer_name}
                        </p>

                        <p>
                            <strong>Email:</strong> {order.customer_email}
                        </p>

                        <p>
                            <strong>Phone:</strong> {order.phone_number}
                        </p>

                        <p>
                            <strong>Delivery location:</strong>{' '}
                            {order.delivery_location}
                        </p>

                        <h4>Ordered Products</h4>

                        {order.items.map((item) => (
                            <div className="farmer-order-item" key={item.id}>
                                <p>
                                    <strong>{item.product_name}</strong>
                                </p>

                                <p>Quantity: {item.quantity}</p>

                                <p>
                                    Subtotal: KSh{' '}
                                    {Number(item.subtotal).toLocaleString()}
                                </p>

                                <label>
                                    Order Status:{' '}
                                    <select
                                        value={item.status}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                item.id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Confirmed">Confirmed</option>
                                        <option value="Delivered">Delivered</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </label>
                            </div>
                        ))}
                    </div>
                ))
            )}
        </section>
    )
}

export default FarmerOrders