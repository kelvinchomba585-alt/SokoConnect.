import { useState, useEffect } from 'react'
import { createOrder } from '../services/orderService'
import {
  initiateMpesaPayment,
  getPaymentStatus
} from '../services/paymentService'

function Checkout({ cartItems, cartTotal }) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    county: '',
    town: '',
    directions: ''
  })

  const [orderConfirmed, setOrderConfirmed] = useState(false)
  const [paymentId, setPaymentId] = useState(null)
  const [paymentStatus, setPaymentStatus] = useState('')
  const [paymentMessage, setPaymentMessage] = useState('')

  useEffect(() => {
      if (!paymentId) return

      let active = true
      let attempts = 0
      let timer

      const checkStatus = async () => {
          try {
              const data = await getPaymentStatus(paymentId)

              if (!active) return

              setPaymentStatus(data.status)

              if (data.status === 'Successful') {
                  setPaymentMessage(
                      `Payment successful! Receipt: ${data.receipt_number || 'Confirmed'}`
                  )
                  return
              }

              if (data.status === 'Failed') {
                  setPaymentMessage('Payment was unsuccessful. Please try again.')
                  return
              }

              attempts++

              if (attempts < 30) {
                  timer = setTimeout(checkStatus, 4000)
              } else {
                  setPaymentMessage(
                      'Payment is still pending. Please check again later.'
                  )
              }

          } catch (error) {
              console.error('Payment status check failed:', error)

              if (active && attempts < 30) {
                  attempts++
                  timer = setTimeout(checkStatus, 4000)
              }
          }
      }

      checkStatus()

      return () => {
          active = false
          clearTimeout(timer)
      }
  }, [paymentId])

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <h1>Your Cart Is Empty</h1>
        <p>Please add some products before proceeding to checkout.</p>

        <a href="/" className="checkout-btn">
          Return to Marketplace
        </a>
      </div>
    )
  }

 const handleSubmit = async (e) => {
    e.preventDefault()

    try {
        const orderData = {
            customer_name: formData.fullName,
            customer_email: formData.email,
            phone_number: formData.phone,

            delivery_location: [
                formData.county,
                formData.town,
                formData.directions
            ].filter(Boolean).join(', '),

            items: cartItems.map((item) => ({
                product: item.id,
                quantity: item.quantity
            }))
        }

        // Create the order first
        const order = await createOrder(orderData)

        // Initiate M-Pesa payment
       const payment = await initiateMpesaPayment(
        order.id,
        formData.phone
        )

        setPaymentId(payment.payment_id)
        setPaymentStatus('Pending')
        setPaymentMessage(
            'Payment request sent! Check your phone and enter your M-Pesa PIN.'
        )

        setOrderConfirmed(true)

    } catch (error) {
        console.error('Order or payment failed:', error)
        alert(error.message || 'Unable to process your order. Please try again.')
    }
}
  if (orderConfirmed) {
    return (
      <div className="checkout-page">
        <div className="order-summary">
          <h1>Order Details Confirmed! ✓</h1>

          <h2> M-Pesa Payment Status: {paymentStatus || 'Pending'}</h2>

          <p>{paymentMessage}</p>

          {paymentStatus === 'Successful' && (
              <p>Thank you! Your payment has been received successfully.</p>
          )}

          {paymentStatus === 'Failed' && (
              <p>Your payment was not completed. Please contact support for assistance.</p>
          )}
          
          <h2>Customer Information</h2>
          <p><strong>Name:</strong> {formData.fullName}</p>
          <p><strong>Phone:</strong> {formData.phone}</p>
          <p><strong>Email:</strong> {formData.email}</p>

          <h2>Delivery Information</h2>
          <p><strong>County:</strong> {formData.county}</p>
          <p><strong>Location:</strong> {formData.town}</p>
          <p><strong>Directions:</strong> {formData.directions || 'None provided'}</p>

          <h2>Amount Payable</h2>
          <h2>KSh {cartTotal.toLocaleString()}</h2>

          <p>Your order details have been confirmed.</p>
        </div>
      </div>
    )
  }
  return (
    <div className="checkout-page">

      <h1>Complete Your Order</h1>
      <p>Provide your details to proceed with your purchase.</p>
      <a href="/" className="back-to-marketplace">
        ← Continue Shopping
      </a>
      <div className="order-summary">
        <h2>Order Summary</h2>

        {cartItems.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          cartItems.map((item) => (
            <div className="order-item" key={item.id}>
              <div>
                <h3>{item.name}</h3>
                <p>
                  KSh {item.price} × {item.quantity}
                </p>
              </div>

              <strong>
                KSh {(item.price * item.quantity).toLocaleString()}
              </strong>
            </div>
          ))
        )}

        <div className="order-total">
          <h3>Total Amount</h3>
          <h3>KSh {cartTotal.toLocaleString()}</h3>
        </div>
      </div>
      <form className="checkout-form" onSubmit={handleSubmit}>

        <h2>Customer Information</h2>

        <label>Full Name</label>
        <input
          type="text"
          placeholder="Enter your full name"
          value={formData.fullName}
          onChange={(e) =>
            setFormData({
              ...formData,
              fullName: e.target.value
            })
          }
          required
        />

        <label>Phone Number</label>
        <input
          type="tel"
          placeholder="e.g. 07XXXXXXXX"
          value={formData.phone}
          onChange={(e) =>
            setFormData({
              ...formData,
              phone: e.target.value
            })
          }
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email address"
          value={formData.email}
          onChange={(e) =>
            setFormData({
              ...formData,
              email: e.target.value
            })
          }
          required
        />

        <h2>Delivery Information</h2>

        <label>County</label>
        <input
          type="text"
          placeholder="Enter your county"
          value={formData.county}
          onChange={(e) =>
            setFormData({
              ...formData,
              county: e.target.value
            })
          }
          required
        />
        <label>Town / Location</label>
        <input
          type="text"
          placeholder="Enter your delivery location"
          value={formData.town}
          onChange={(e) =>
            setFormData({
              ...formData,
              town: e.target.value
            })
          }
          required
        />

        <label>Additional Directions</label>
        <textarea
          placeholder="Describe your delivery location"
          rows="4"
          value={formData.directions}
          onChange={(e) =>
            setFormData({
              ...formData,
              directions: e.target.value
            })
          }
        ></textarea>

        <button type="submit">
          Continue to Payment →
        </button>

      </form>

    </div>
  )
}

export default Checkout