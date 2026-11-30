
import { useEffect, useState } from 'react'
import API from '../services/api'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  const trackingSteps = [
    'PENDING',
    'CONFIRMED',
    'SHIPPED',
    'DELIVERED'
  ]

  useEffect(() => {
    async function fetchMyOrders() {
      try {
        const response = await API.get('/orders/my-orders')
        setOrders(Array.isArray(response.data) ? response.data : [])
      } catch (err) {
        console.error('My Orders Error:', err)
        setError('Unable to load your orders.')
      } finally {
        setLoading(false)
      }
    }

    fetchMyOrders()
  }, [])

  async function viewOrderDetails(orderId) {
    try {
      setDetailsLoading(true)
      const response = await API.get(`/orders/${orderId}/details`)
      setSelectedOrder(response.data)
    } catch (err) {
      console.error('Order Details Error:', err)
      alert('Unable to load order details.')
    } finally {
      setDetailsLoading(false)
    }
  }

  function formatPrice(price) {
    return Number(price || 0).toLocaleString('en-IN')
  }

  function formatDate(date) {
    return date ? new Date(date).toLocaleString('en-IN') : 'Not available'
  }

  function OrderTracking({ status }) {
    const currentStep = trackingSteps.indexOf(status)

    return (
      <div className="order-tracking">
        <h3>Order Tracking</h3>

        <div className="tracking-progress">
          {trackingSteps.map((step, index) => (
            <div className="tracking-step" key={step}>
              <div className="tracking-content">
                <div className={`tracking-circle ${
                  currentStep >= 0 && index <= currentStep ? 'completed' : ''
                }`}>
                  {currentStep >= 0 && index <= currentStep
                    ? '✓'
                    : index + 1}
                </div>

                <span className={
                  currentStep >= 0 && index <= currentStep
                    ? 'tracking-label active'
                    : 'tracking-label'
                }>
                  {step}
                </span>
              </div>

              {index < trackingSteps.length - 1 && (
                <div className={`tracking-line ${
                  currentStep > index ? 'completed-line' : ''
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (loading) {
    return <div className="my-orders-page"><p>Loading your orders...</p></div>
  }

  if (error) {
    return <div className="my-orders-page"><p>{error}</p></div>
  }

  // Order Details Page

  if (selectedOrder) {
    const items = Array.isArray(selectedOrder.items)
      ? selectedOrder.items
      : []

    return (
      <section className="my-orders-page order-details-page">

        <button
          className="back-orders-btn"
          onClick={() => setSelectedOrder(null)}
        >
          ← Back to My Orders
        </button>

        <div className="details-heading">
          <h2>Order Details</h2>
          <p>Thank you for shopping with ShopKart!</p>
        </div>

        <div className="order-info-card">
          <div>
            <span>Order Number</span>
            <h3>#{selectedOrder.orderId}</h3>
          </div>

          <div>
            <span>Order Date</span>
            <h3>{formatDate(selectedOrder.orderDate)}</h3>
          </div>

          <div>
            <span>Order Status</span>
            <h3>
              <span className={`order-status ${String(selectedOrder.status).toLowerCase()}`}>
                {selectedOrder.status}
              </span>
            </h3>
          </div>
        </div>

        <div className="order-details-section">
          <OrderTracking status={selectedOrder.status} />
        </div>

        <div className="order-details-section">
          <h2>Ordered Products</h2>

          {items.length === 0 ? (
            <p>No product details available.</p>
          ) : (
            items.map((item, index) => (
              <div className="ordered-product-row" key={index}>
                <div className="ordered-product-icon">
                  <span>🛍️</span>
                </div>

                <div className="ordered-product-info">
                  <h3>{item.productName}</h3>
                  <p>Quantity: {item.quantity}</p>
                  <p>Price: ₹{formatPrice(item.price)}</p>
                </div>

                <div className="ordered-product-subtotal">
                  <span>Subtotal</span>
                  <h3>
                    ₹{formatPrice(item.quantity * item.price)}
                  </h3>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="order-total-card">
          <span>Total Amount</span>
          <h2>₹{formatPrice(selectedOrder.totalAmount)}</h2>
        </div>

      </section>
    )
  }

  // My Orders List

  return (
    <section className="my-orders-page">

      <div className="my-orders-heading">
        <div>
          <h2>My Orders</h2>
          <p>Track and manage your ShopKart purchases.</p>
        </div>

        <div className="orders-count">
          {orders.length} Orders
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <h2>🛒</h2>
          <h3>No orders yet!</h3>
          <p>Your orders will appear here after shopping.</p>
        </div>
      ) : (
        <div className="my-orders-list">

          {orders.map((order) => (
            <div className="my-order-card" key={order.orderId}>

              <div className="my-order-header">
                <div>
                  <span>ORDER NUMBER</span>
                  <h3>#{order.orderId}</h3>
                </div>

                <div>
                  <span>ORDER DATE</span>
                  <p>{formatDate(order.orderDate)}</p>
                </div>

                <div>
                  <span>TOTAL AMOUNT</span>
                  <h3>₹{formatPrice(order.totalAmount)}</h3>
                </div>

                <div>
                  <span>STATUS</span>
                  <span className={`order-status ${String(order.status).toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              <OrderTracking status={order.status} />

              <div className="my-order-footer">
                <span>Your order is being processed by ShopKart.</span>

                <button
                  className="view-details-btn"
                  onClick={() => viewOrderDetails(order.orderId)}
                  disabled={detailsLoading}
                >
                  View Details →
                </button>
              </div>

            </div>
          ))}

        </div>
      )}

      {detailsLoading && (
        <p className="details-loading">Loading order details...</p>
      )}

    </section>
  )
}

export default MyOrders
