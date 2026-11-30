
import { useEffect, useState } from 'react'
import API from './services/api'

function CustomerDashboard({ user, onViewOrders, onShopNow }) {

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await API.get('/orders/my-orders')
        setOrders(Array.isArray(response.data) ? response.data : [])
      } catch (err) {
        console.error('Dashboard orders error:', err)
        setError('Unable to load recent orders.')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
    .slice(0, 3)

  return (
    <section className="customer-dashboard">

      {/* Welcome Section */}
      <div className="dashboard-welcome">
        <h1>Welcome, {user?.fullName || 'Customer'}!</h1>
        <p>Welcome to your ShopKart Customer Dashboard.</p>
      </div>

      {/* Profile Section */}
      <div className="customer-profile">
        <h2>My Profile</h2>

        <p>
          <strong>Name:</strong> {user?.fullName || 'Not available'}
        </p>

        <p>
          <strong>Email:</strong> {user?.email || 'Not available'}
        </p>
      </div>

      {/* Statistics Section */}
      <div className="customer-dashboard-stats">

        <div className="dashboard-stat-card">
          <h3>Total Orders</h3>
          <h2>{loading ? '...' : orders.length}</h2>
        </div>

        <div className="dashboard-stat-card">
          <h3>Orders Shown</h3>
          <h2>{loading ? '...' : recentOrders.length}</h2>
        </div>

      </div>

      {/* Recent Orders Section */}
      <div className="customer-recent-orders">

        <h2>Recent Orders</h2>

        {loading && (
          <p>Loading orders...</p>
        )}

        {!loading && error && (
          <p>{error}</p>
        )}

        {!loading && !error && orders.length === 0 && (
          <p>You have not placed any orders yet.</p>
        )}

        {!loading && !error && recentOrders.map((order) => (

          <div className="customer-order-card" key={order.orderId}>

            <h3>Order #{order.orderId}</h3>

            <p>
              Date: {new Date(order.orderDate).toLocaleDateString()}
            </p>

            <p>
              Total: ₹{Number(order.totalAmount).toLocaleString('en-IN')}
            </p>

            <p>
              Status: <strong>{order.status}</strong>
            </p>

          </div>

        ))}

        <button onClick={onViewOrders}>
          View All My Orders
        </button>

      </div>

      {/* Shopping Button */}
      <div className="customer-dashboard-actions">
        <button onClick={onShopNow}>
          Continue Shopping
        </button>
      </div>

    </section>
  )
}

export default CustomerDashboard
