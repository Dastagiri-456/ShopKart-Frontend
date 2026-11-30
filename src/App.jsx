
import { useEffect, useState } from 'react'
import './App.css'
import API from './services/api'
import Login from './components/Login'
import Register from './components/Register'
import MyOrders from './components/MyOrders'
import AdminDashboard from './components/AdminDashboard'
import CustomerDashboard from './CustomerDashboard'

function App() {
  const [products, setProducts] = useState([])
  const [cartItems, setCartItems] = useState([])
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('token'))
  )

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })

  const [authPage, setAuthPage] = useState(() => {
    const role = localStorage.getItem('role')
    const token = localStorage.getItem('token')

    if (role === 'ADMIN') return 'admin'
    if (token && role === 'CUSTOMER') return 'customer'

    return ''
  })

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    try {
      setLoading(true)
      const response = await API.get('/products')
      setProducts(Array.isArray(response.data) ? response.data : [])
      setError('')
    } catch (err) {
      console.error('PRODUCT API ERROR:', err)
      setError('Unable to load products. Please check the backend.')
    } finally {
      setLoading(false)
    }
  }

  function handleLoginSuccess(userData) {
    setIsLoggedIn(true)
    setUser(userData)

    localStorage.setItem('user', JSON.stringify(userData))

    const role = userData?.role || localStorage.getItem('role')

    if (role === 'ADMIN') {
      setAuthPage('admin')
    } else {
      setAuthPage('customer')
    }

    alert('Welcome to ShopKart!')
  }

  function handleRegisterSuccess() {
    setAuthPage('login')
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('user')

    setIsLoggedIn(false)
    setUser(null)
    setCartItems([])
    setAuthPage('')
    setSelectedProduct(null)

    alert('You have logged out successfully.')
  }

  function addToCart(product) {
    if (product.stock <= 0) {
      alert('This product is out of stock!')
      return
    }

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.productId === product.productId
      )

      if (existingItem) {
        if (existingItem.quantity >= existingItem.stock) {
          alert('Maximum available stock reached!')
          return previousItems
        }

        return previousItems.map((item) =>
          item.productId === product.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...previousItems, { ...product, quantity: 1 }]
    })
  }

  function increaseQuantity(productId) {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: Math.min(item.quantity + 1, item.stock)
            }
          : item
      )
    )
  }

  function decreaseQuantity(productId) {
    setCartItems((previousItems) =>
      previousItems
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  function removeFromCart(productId) {
    setCartItems((previousItems) =>
      previousItems.filter(
        (item) => item.productId !== productId
      )
    )
  }

  async function handleCheckout() {
    if (!isLoggedIn) {
      alert('Please login before placing an order.')
      setAuthPage('login')
      return
    }

    if (cartItems.length === 0) {
      alert('Your cart is empty!')
      return
    }

    try {
      setCheckoutLoading(true)

      await API.delete('/cart/clear')

      for (const item of cartItems) {
        await API.post('/cart/add', null, {
          params: {
            productId: item.productId,
            quantity: item.quantity
          }
        })
      }

      await API.post('/orders/place')

      alert('Order placed successfully!')

      setCartItems([])
      await fetchProducts()

    } catch (err) {
      console.error('Checkout error:', err)

      alert(
        'Failed URL: ' + (err.config?.url || 'Unknown') +
        '\nMethod: ' + (err.config?.method || 'Unknown') +
        '\nStatus: ' + (err.response?.status || 'No response') +
        '\nError: ' + JSON.stringify(err.response?.data)
      )
    } finally {
      setCheckoutLoading(false)
    }
  }

  async function viewProductDetails(productId) {
    try {
      const response = await API.get(`/products/${productId}`)
      setSelectedProduct(response.data)
    } catch (err) {
      console.error('Product details error:', err)
      alert('Unable to load product details.')
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.productName || '')
      .toLowerCase()
      .includes(searchText.toLowerCase())

    const matchesCategory =
      selectedCategory === 'all' ||
      String(product.categoryId) === selectedCategory

    return matchesSearch && matchesCategory
  })

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  return (
    <div className="App">

      {/* Navigation */}
      <nav className="navbar">

        <h2
          className="logo"
          onClick={() => {
            setAuthPage('')
            setSelectedProduct(null)
          }}
        >
          ShopKart
        </h2>

        <input
          className="search"
          type="text"
          placeholder="Search products..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <div className="nav-links">

          <a href="#home" onClick={() => setAuthPage('')}>Home</a>

          <a href="#products" onClick={() => setAuthPage('')}>Products</a>

          <a href="#cart" onClick={() => setAuthPage('')}>
            Cart ({cartCount})
          </a>

          {isLoggedIn && localStorage.getItem('role') === 'ADMIN' && (
            <button onClick={() => setAuthPage('admin')}>
              Admin Dashboard
            </button>
          )}

          {isLoggedIn && localStorage.getItem('role') === 'CUSTOMER' && (
            <button onClick={() => setAuthPage('customer')}>
              Customer Dashboard
            </button>
          )}

          {isLoggedIn && (
            <button onClick={() => {
              setSelectedProduct(null)
              setAuthPage('myorders')
            }}>
              My Orders
            </button>
          )}

          {!isLoggedIn ? (
            <>
              <button onClick={() => setAuthPage('login')}>
                Login
              </button>

              <button onClick={() => setAuthPage('register')}>
                Register
              </button>
            </>
          ) : (
            <button onClick={handleLogout}>
              Logout
            </button>
          )}

        </div>
      </nav>

      {/* Admin Dashboard */}
      {authPage === 'admin' ? (

        <AdminDashboard />

      ) : authPage === 'customer' ? (

        <CustomerDashboard
          user={user}
          onViewOrders={() => setAuthPage('myorders')}
          onShopNow={() => setAuthPage('')}
        />

      ) : authPage === 'myorders' ? (

        <MyOrders />

      ) : (
        <>

          {/* Login */}
          {authPage === 'login' && (
            <Login onLoginSuccess={handleLoginSuccess} />
          )}

          {/* Register */}
          {authPage === 'register' && (
            <Register onRegisterSuccess={handleRegisterSuccess} />
          )}

          {/* Hero */}
          <section className="hero" id="home">
            <h1>Welcome to ShopKart</h1>
            <h2>Your One-Stop Electronics Store</h2>
            <p>Discover the latest electronics at great prices.</p>

            <a href="#products">
              <button>Shop Now</button>
            </a>
          </section>

          {/* Categories */}
          <section className="categories">
            <h2>Our Categories</h2>

            <div className="category-list">

              <button
                className="category-card"
                onClick={() => setSelectedCategory('all')}
              >
                All Products
              </button>

              <button
                className="category-card"
                onClick={() => setSelectedCategory('2')}
              >
                Mobiles
              </button>

              <button
                className="category-card"
                onClick={() => setSelectedCategory('6')}
              >
                Keyboards
              </button>

              <button
                className="category-card"
                onClick={() => setSelectedCategory('3')}
              >
                Computer Accessories
              </button>

              <button
                className="category-card"
                onClick={() => setSelectedCategory('7')}
              >
                Tablets
              </button>

            </div>
          </section>

          {/* Products */}
          <section className="products" id="products">

            <h2>ShopKart Products</h2>

            {loading && <p>Loading products...</p>}

            {!loading && error && <p>{error}</p>}

            {!loading && !error && filteredProducts.length === 0 && (
              <p>No products found.</p>
            )}

            <div className="product-list">

              {!loading && !error && filteredProducts.map((product) => (

                <div className="product-card" key={product.productId}>

                  <div className="product-image">

                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.productName}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="image-placeholder">
                        No Image Available
                      </div>
                    )}

                  </div>

                  <h3>{product.productName}</h3>
                  <p>Brand: {product.brand}</p>
                  <p>Price: ₹{product.price}</p>
                  <p>Stock: {product.stock}</p>

                  <button
                    onClick={() => addToCart(product)}
                    disabled={product.stock <= 0}
                  >
                    {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>

                  <button
                    onClick={() => viewProductDetails(product.productId)}
                  >
                    View Details
                  </button>

                </div>

              ))}

            </div>
          </section>

          {/* Product Details */}
          {selectedProduct && (
            <section className="products">

              <h2>Product Details</h2>

              <div className="product-card">

                <h3>{selectedProduct.productName}</h3>
                <p>Brand: {selectedProduct.brand}</p>
                <p>
                  Category: {selectedProduct.categoryName || 'Not Available'}
                </p>
                <p>Description: {selectedProduct.description}</p>
                <p>Price: ₹{selectedProduct.price}</p>
                <p>Available Stock: {selectedProduct.stock}</p>

                <button onClick={() => addToCart(selectedProduct)}>
                  Add to Cart
                </button>

                <button onClick={() => setSelectedProduct(null)}>
                  Close Details
                </button>

              </div>
            </section>
          )}

          {/* Professional Shopping Cart */}
          <section className="cart-section" id="cart">

            <div className="cart-heading">
              <h2>Shopping Cart</h2>
              <p>Review your selected products before checkout.</p>
            </div>

            {cartItems.length === 0 ? (

              <div className="empty-cart">
                <h3>Your cart is empty</h3>
                <p>Add products to your cart to continue shopping.</p>
              </div>

            ) : (

              <div className="cart-layout">

                <div className="cart-items-list">

                  {cartItems.map((item) => (

                    <div className="cart-item-card" key={item.productId}>

                      <div className="cart-item-image">

                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                          />
                        ) : (
                          <div className="cart-image-placeholder">
                            No Image
                          </div>
                        )}

                      </div>

                      <div className="cart-item-info">

                        <h3>{item.productName}</h3>

                        <p>Brand: {item.brand}</p>

                        <p className="cart-price">
                          ₹{item.price.toLocaleString('en-IN')}
                        </p>

                        <div className="cart-quantity-controls">

                          <button
                            onClick={() => decreaseQuantity(item.productId)}
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() => increaseQuantity(item.productId)}
                            disabled={item.quantity >= item.stock}
                          >
                            +
                          </button>

                        </div>

                        <button
                          className="cart-remove-btn"
                          onClick={() => removeFromCart(item.productId)}
                        >
                          Remove
                        </button>

                      </div>

                      <div className="cart-item-subtotal">
                        <span>Subtotal</span>

                        <strong>
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </strong>
                      </div>

                    </div>

                  ))}

                </div>

                <div className="cart-summary">

                  <h3>Order Summary</h3>

                  <div className="cart-summary-row">
                    <span>Total Items</span>
                    <strong>{cartCount}</strong>
                  </div>

                  <div className="cart-summary-row cart-grand-total">
                    <span>Total Amount</span>
                    <strong>
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </strong>
                  </div>

                  <button
                    className="checkout-btn"
                    onClick={handleCheckout}
                    disabled={cartItems.length === 0 || checkoutLoading}
                  >
                    {checkoutLoading
                      ? 'Placing Order...'
                      : 'Proceed to Checkout'}
                  </button>

                  <p className="cart-secure-text">
                    Secure checkout with ShopKart
                  </p>

                </div>

              </div>

            )}

          </section>

          {/* Footer */}
          <footer>
            <p>© 2026 ShopKart. All Rights Reserved.</p>
          </footer>

        </>
      )}

    </div>
  )
}

export default App
