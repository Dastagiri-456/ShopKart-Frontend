
import { useEffect, useState } from 'react'
import API from '../services/api'

function AdminDashboard() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])

  const [loading, setLoading] = useState(true)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [showOrders, setShowOrders] = useState(false)

  const [selectedOrder, setSelectedOrder] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [productName, setProductName] = useState('')
  const [brand, setBrand] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [categoryId, setCategoryId] = useState('')

  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const orderStatuses = [
    'PENDING',
    'CONFIRMED',
    'SHIPPED',
    'DELIVERED'
  ]

  useEffect(() => {
    fetchDashboardData()
    fetchOrders(false)
  }, [])

  async function fetchDashboardData() {
    try {
      setLoading(true)
      setError('')

      const [productResponse, categoryResponse] = await Promise.all([
        API.get('/products'),
        API.get('/categories')
      ])

      setProducts(productResponse.data || [])
      setCategories(categoryResponse.data || [])

    } catch (err) {
      console.error('Admin dashboard error:', err)
      setError('Unable to load dashboard data. Please check your backend and login.')
    } finally {
      setLoading(false)
    }
  }

  // Load order count automatically.
  // showSection controls whether the orders table is displayed.
  async function fetchOrders(showSection = true) {
    try {
      setOrdersLoading(true)
      setMessage('')

      const response = await API.get('/orders/admin/all')

      setOrders(response.data || [])

      if (showSection) {
        setShowOrders(true)
      }

    } catch (err) {
      console.error('Fetch orders error:', err)
      setMessage(
        err.response?.data?.message ||
        'Unable to load orders. Please check your admin login.'
      )
    } finally {
      setOrdersLoading(false)
    }
  }

  async function handleViewOrderDetails(orderId) {
    try {
      setDetailsLoading(true)
      setSelectedOrder(null)
      setMessage('')

      const response = await API.get(
        `/orders/admin/${orderId}/details`
      )

      setSelectedOrder(response.data)

    } catch (err) {
      console.error('Order details error:', err)
      setMessage(
        err.response?.data?.message ||
        'Unable to load order details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  async function handleUpdateOrderStatus(orderId, status) {
    try {
      setMessage('')

      await API.put(
        `/orders/admin/${orderId}/status`,
        null,
        {
          params: { status }
        }
      )

      setMessage(`Order #${orderId} status updated successfully!`)

      await fetchOrders()

    } catch (err) {
      console.error('Update order status error:', err)
      setMessage(
        err.response?.data?.message ||
        'Unable to update order status.'
      )
    }
  }

  function resetForm() {
    setProductName('')
    setBrand('')
    setPrice('')
    setStock('')
    setDescription('')
    setImageUrl('')
    setCategoryId('')
    setEditId(null)
  }

  async function handleAddProduct(e) {
    e.preventDefault()

    try {
      setSaving(true)
      setMessage('')

      const productData = {
        productName,
        brand,
        price: Number(price),
        stock: Number(stock),
        description,
        imageUrl,
        category: categoryId
          ? { categoryId: Number(categoryId) }
          : null
      }

      await API.post('/products', productData)

      setMessage('Product added successfully!')
      resetForm()
      await fetchDashboardData()

    } catch (err) {
      console.error('Add product error:', err)
      setMessage(
        err.response?.data?.message ||
        'Unable to add product. Please check the details.'
      )
    } finally {
      setSaving(false)
    }
  }

  function handleEdit(product) {
    setEditId(product.productId)
    setProductName(product.productName || '')
    setBrand(product.brand || '')
    setPrice(product.price ?? '')
    setStock(product.stock ?? '')
    setDescription(product.description || '')
    setImageUrl(product.imageUrl || '')
    setCategoryId(
      (product.category?.categoryId ?? product.categoryId ?? '').toString()
    )

    setMessage('Editing product ID: ' + product.productId)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  async function handleUpdateProduct(e) {
    e.preventDefault()

    try {
      setSaving(true)
      setMessage('')

      const productData = {
        productName,
        brand,
        price: Number(price),
        stock: Number(stock),
        description,
        imageUrl,
        category: categoryId
          ? { categoryId: Number(categoryId) }
          : null
      }

      await API.put(`/products/${editId}`, productData)

      setMessage('Product updated successfully!')
      resetForm()
      await fetchDashboardData()

    } catch (err) {
      console.error('Update product error:', err)
      setMessage(
        err.response?.data?.message ||
        'Unable to update product. Please check the details.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteProduct(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmDelete) return

    try {
      await API.delete(`/products/${id}`)

      setMessage('Product deleted successfully!')

      if (editId === id) {
        resetForm()
      }

      await fetchDashboardData()

    } catch (err) {
      console.error('Delete product error:', err)

      setMessage(
        err.response?.data?.message ||
        'Unable to delete product.'
      )
    }
  }

  return (
    <div className="admin-dashboard">

      <h1>ShopKart Admin Dashboard</h1>
      <p>Welcome, Administrator!</p>

      {loading && <p>Loading dashboard...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <>

          <div className="admin-menu">

            <div className="admin-card">
              <h3>Manage Products</h3>
              <h2>{products.length}</h2>
              <p>Total Products</p>
            </div>

            <div className="admin-card">
              <h3>Manage Categories</h3>
              <h2>{categories.length}</h2>
              <p>Total Categories</p>
            </div>

            <div className="admin-card">
              <h3>Manage Orders</h3>
              <h2>{orders.length}</h2>
              <p>Total Orders</p>

              <button
                type="button"
                onClick={() => fetchOrders(true)}
                disabled={ordersLoading}
              >
                {ordersLoading ? 'Loading...' : 'View All Orders'}
              </button>
            </div>

          </div>

          <hr />

          {message && <p>{message}</p>}

          {showOrders && (
            <>
              <h2>All Customer Orders</h2>

              <button
                type="button"
                onClick={() => fetchOrders(true)}
                disabled={ordersLoading}
              >
                Refresh Orders
              </button>

              {ordersLoading && <p>Loading orders...</p>}

              {!ordersLoading && orders.length === 0 && (
                <p>No customer orders found.</p>
              )}

              {!ordersLoading && orders.length > 0 && (
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Order Date</th>
                      <th>Total Amount</th>
                      <th>Status</th>
                      <th>Update Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.orderId}>
                        <td>{order.orderId}</td>

                        <td>
                          {order.orderDate
                            ? new Date(order.orderDate).toLocaleString()
                            : 'N/A'}
                        </td>

                        <td>₹{order.totalAmount}</td>

                        <td>{order.status}</td>

                        <td>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(
                                order.orderId,
                                e.target.value
                              )
                            }
                          >
                            {orderStatuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              handleViewOrderDetails(order.orderId)
                            }
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {detailsLoading && (
                <p>Loading order details...</p>
              )}

              {selectedOrder && (
                <div className="admin-order-details">

                  <h2>Order Details - #{selectedOrder.orderId}</h2>

                  <h3>Customer Information</h3>

                  <p>
                    <strong>Name:</strong>{' '}
                    {selectedOrder.customerName || 'N/A'}
                  </p>

                  <p>
                    <strong>Email:</strong>{' '}
                    {selectedOrder.customerEmail || 'N/A'}
                  </p>

                  <p>
                    <strong>Phone:</strong>{' '}
                    {selectedOrder.customerPhone || 'N/A'}
                  </p>

                  <p>
                    <strong>Order Date:</strong>{' '}
                    {selectedOrder.orderDate
                      ? new Date(selectedOrder.orderDate).toLocaleString()
                      : 'N/A'}
                  </p>

                  <p>
                    <strong>Status:</strong>{' '}
                    {selectedOrder.status}
                  </p>

                  <h3>Ordered Products</h3>

                  {selectedOrder.items &&
                    selectedOrder.items.length > 0 ? (
                    <table>
                      <thead>
                        <tr>
                          <th>Product ID</th>
                          <th>Product Name</th>
                          <th>Quantity</th>
                          <th>Price</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedOrder.items.map((item, index) => (
                          <tr key={item.productId ?? index}>
                            <td>{item.productId}</td>
                            <td>{item.productName}</td>
                            <td>{item.quantity}</td>
                            <td>₹{item.price}</td>
                            <td>
                              ₹{Number(item.price) * Number(item.quantity)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p>No products found in this order.</p>
                  )}

                  <h3>
                    Total Amount: ₹{selectedOrder.totalAmount}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                  >
                    Close Details
                  </button>

                </div>
              )}

              <hr />
            </>
          )}

          <h2>{editId ? 'Update Product' : 'Add New Product'}</h2>

          <form onSubmit={editId ? handleUpdateProduct : handleAddProduct}>

            <input
              type="text"
              placeholder="Product Name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              required
            />

            <input
              type="number"
              placeholder="Price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              min="0.01"
              step="0.01"
              required
            />

            <input
              type="number"
              placeholder="Stock"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              min="0"
              required
            />

            <textarea
              placeholder="Product Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option
                  key={category.categoryId}
                  value={category.categoryId}
                >
                  {category.categoryName}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Image URL (example: /images/mouse.png)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />

            <button type="submit" disabled={saving}>
              {saving
                ? 'Please wait...'
                : editId
                  ? 'Update Product'
                  : 'Add Product'}
            </button>

            {editId && (
              <button
                type="button"
                onClick={() => {
                  resetForm()
                  setMessage('Edit cancelled.')
                }}
              >
                Cancel Edit
              </button>
            )}

          </form>

          <hr />

          <h2>Product List</h2>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.productId}>
                  <td>{product.productId}</td>
                  <td>{product.productName}</td>
                  <td>{product.brand}</td>
                  <td>₹{product.price}</td>
                  <td>{product.stock}</td>

                  <td>
                    <button onClick={() => handleEdit(product)}>
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteProduct(product.productId)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        </>
      )}

    </div>
  )
}

export default AdminDashboard
