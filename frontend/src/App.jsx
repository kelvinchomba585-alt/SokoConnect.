import { useState, useEffect } from 'react'
import farmImage from './assets/farm-market.jpg'
import './App.css'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Checkout from './pages/Checkout'
import { getProducts, deleteProduct } from './services/productService'
import AddProduct from './pages/AddProduct'
import EditProduct from './pages/EditProduct'
import FarmerDashboard from './pages/FarmerDashboard'
import BuyerDashboard from './pages/BuyerDashboard'
import Register from './pages/Register'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [selectedCategory, setSelectedCategory] = useState('All Products')
  const [searchTerm, setSearchTerm] = useState('')
  const [cartItems, setCartItems] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [recentlyAdded, setRecentlyAdded] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem('accessToken'))
  );

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const updateAuthStatus = () => {
      setIsLoggedIn(Boolean(localStorage.getItem('accessToken')));
    };

    window.addEventListener('authChanged', updateAuthStatus);

    return () => {
      window.removeEventListener('authChanged', updateAuthStatus);
    };
  }, []);

 useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts()
        setProducts(data)
      } catch (err) {
        setError('Unable to load products. Please try again.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    window.addEventListener('productsUpdated', fetchProducts)

    fetchProducts()

    return () => {
      window.removeEventListener('productsUpdated', fetchProducts)
    }
  }, [])

  const categories = [
    'All Products',
    'Vegetables',
    'Fruits',
    'Cereals & Grains',
    'Eggs',
    'Poultry'
  ]

  // const products = [
  //   {
  //     id: 1,
  //     name: 'Fresh Sukuma Wiki',
  //     category: 'Vegetables',
  //     location: 'Kagumo, Kirinyaga',
  //     price: 30,
  //     unit: 'bunch',
  //     stock: 50,
  //     image: '🥬'
  //   },
  //  {
  //     id: 2,
  //     name: 'Fresh Tomatoes',
  //     category: 'Vegetables',
  //     location: 'Kagumo, Kirinyaga',
  //     price: 80,
  //     unit: 'kg',
  //     stock: 100,
  //     image: '🍅'
  //   },
  //   {
  //     id: 3,
  //     name: 'Dry Maize',
  //     category: 'Cereals & Grains',
  //     location: 'Kirinyaga County',
  //     price: 120,
  //     unit: 'kg',
  //     stock: 200,
  //     image: '🌽'
  //   },
  //   {
  //     id: 4,
  //     name: 'Fresh Farm Eggs',
  //     category: 'Eggs',
  //     location: 'Kagumo, Kirinyaga',
  //     price: 450,
  //     unit: 'tray',
  //     stock: 30,
  //     image: '🥚'
  //   },
  //   {
  //     id: 5,
  //     name: 'Ripe Bananas',
  //     category: 'Fruits',
  //     location: 'Kagumo, Kirinyaga',
  //     price: 100,
  //     unit: 'bunch',
  //     stock: 80,
  //     image: '🍌'
  //   },
  //   {
  //     id: 6,
  //     name: 'Fresh Avocados',
  //     category: 'Fruits',
  //     location: 'Kirinyaga County',
  //     price: 20,
  //     unit: 'piece',
  //     stock: 150,
  //     image: '🥑'
  //   },
  //   {
  //     id: 7,
  //     name: 'Indigenous Chicken',
  //     category: 'Poultry',
  //     location: 'Kagumo, Kirinyaga',
  //     price: 900,
  //     unit: 'bird',
  //     stock: 20,
  //     image: '🐓'
  //   },
  //   {
  //     id: 8,
  //     name: 'Broiler Chicken',
  //     category: 'Poultry',
  //     location: 'Kirinyaga County',
  //     price: 650,
  //     unit: 'bird',
  //     stock: 40,
  //     image: '🐔'
  //   }
  // ]
  const getProductEmoji = (category) => {
    const emojis = {
      Vegetables: '🥬',
      Fruits: '🍌',
      'Cereals & Grains': '🌽',
      Eggs: '🥚',
      Poultry: '🐓',
    }

    return emojis[category] || '🌱'
  }
  const filteredProducts = products.filter(product => {

  const matchesCategory =
    selectedCategory === 'All Products' ||
    product.category === selectedCategory

  const matchesSearch =
    product.name.toLowerCase().includes(searchTerm.toLowerCase())

  return matchesCategory && matchesSearch

  })
  const addToCart = (product) => {
    const currentItem = cartItems.find(
      item => item.id === product.id
    )

    if (currentItem && currentItem.quantity >= product.stock) {
      alert('Sorry! No more stock available for this product.')
      return
    }
    setCartItems(currentItems => {

      const existingItem = currentItems.find(
        item => item.id === product.id
      )

      if (existingItem) {
        return currentItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [
        ...currentItems,
        { ...product, quantity: 1 }
      ]
    })

     setRecentlyAdded(product.id)

        setTimeout(() => {
          setRecentlyAdded(null)
        }, 1000)
  }
  
  const handleDeleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmDelete) return

    try {
      await deleteProduct(id)
      alert('Product deleted successfully!')
    } catch (err) {
      alert('Unable to delete product. Please try again.')
      console.error(err)
    }
  }

  const increaseQuantity = (productId) => {
    setCartItems(currentItems =>
      currentItems.map(item => {
        if (item.id === productId) {
          if (item.quantity >= item.stock) {
            alert('Sorry! You have reached the available stock.')
            return item
          }

          return { ...item, quantity: item.quantity + 1 }
        }

        return item
      })
    )
  }
   

  const decreaseQuantity = (productId) => {
    setCartItems(currentItems =>
      currentItems
        .map(item =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  const removeFromCart = (productId) => {
    setCartItems(currentItems =>
      currentItems.filter(item => item.id !== productId)
    )
  }
  
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

 return (
   <BrowserRouter>

    {/* <nav className="main-navigation">
      <Link to="/">Home</Link>
      <Link to="/farmer-dashboard">Farmer Dashboard</Link>
      <Link to="/add-product">Add Product</Link>
      <Link to="/" onClick={() => setCartOpen(true)}>
       🛒 Cart ({cartCount})
      </Link>
      <Link to="/register">Register</Link>
      <Link to="/login">Login</Link>
    </nav> */}

    <Routes>

        <Route
          path="/"
          element={
            <div className="app">
              <header className="navbar">
                <div className="logo">
                  Soko<span>Connect</span>
                </div>

                <nav>
                  <a href="/">Home</a>
                  <a href="#products">Products</a>
                  <a
                    href="#about"
                    onClick={(e) => {
                      e.preventDefault()
                      document.getElementById('about')?.scrollIntoView({
                        behavior: 'smooth'
                      })
                    }}
                  >
                    About Us
                  </a>
                </nav>
                {cartOpen && (
                  <div className="cart-panel">
                    < div className="cart-header">
                      <h2>Your Shopping Cart</h2>
                      <button onClick={() => setCartOpen(false)}>✕</button>
                    </div>

                    {cartItems.length === 0 ? (
                      <p>Your cart is empty.</p>
                    ) : (
                        <>
                          {cartItems.map(item => (
                            <div className="cart-item" key={item.id}>
                              <div>
                                <h4>{item.name}</h4>
                                <p>KSh {item.price} / {item.unit}</p>
                              </div>

                              <div className="cart-controls">
                                <button onClick={() => decreaseQuantity(item.id)}>-</button>
                                <span>{item.quantity}</span>
                                <button onClick={() => increaseQuantity(item.id)}>+</button>
                                <button onClick={() => removeFromCart(item.id)}>Remove</button>
                              </div>

                              <strong>
                                KSh {(item.price * item.quantity).toLocaleString()}
                              </strong>
                            </div>
                          ))}

                          <div className="cart-total">
                            <h3>Total: KSh {cartTotal.toLocaleString()}</h3>
                          </div>
                          <Link
                            to="/checkout"
                            className="checkout-btn"
                            style={{
                              display: 'block',
                              textAlign: 'center',
                              textDecoration: 'none',
                              pointerEvents: cartItems.length === 0 ? 'none' : 'auto',
                              opacity: cartItems.length === 0 ? 0.5 : 1
                            }}
                          >
                            Proceed to Checkout →
                          </Link>
                        </>
                    )}
                  </div>
                )}

                <button
                  className="cart-btn"
                  onClick={() => setCartOpen(!cartOpen)}
                >
                  🛒 Cart ({cartCount})
                </button>

                <div className="auth-buttons">
                  {isLoggedIn ? (
                    <button
                      className="login-btn"
                      onClick={() => {
                        localStorage.removeItem('accessToken');
                        localStorage.removeItem('refreshToken');
                        setIsLoggedIn(false);
                        window.location.href = '/';
                      }}
                    >
                      Logout
                    </button>
                  ) : (
                    <>
                      <Link to="/login" className="login-btn">
                        Login
                      </Link>

                      <Link to="/register" className="register-btn">
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </header>

        <main>
          <section className="hero-section">
            <div className="hero-layout">

              <div className="hero-content">
                <p className="tagline">WELCOME TO SOKOCONNECT</p>

                <h1>
                  Connecting Farmers to
                  <span> Better Markets.</span>
                </h1>

                <p className="hero-description">
                  A marketplace connecting small-scale farmers directly
                  with buyers. Grow your business, reach more customers
                  and get better value for your produce.
                </p>

                <p className="slogan">
                  Grow More. Waste Less. Earn Better.
                </p>

               <button
                  className="explore-btn"
                  onClick={() =>
                    document.getElementById('products')?.scrollIntoView({
                      behavior: 'smooth'
                    })
                  }
                >
                  Explore Marketplace
                </button>
              </div>

              <div className="hero-image">
                <img src={farmImage} alt="Farmer displaying fresh agricultural produce" />
              </div>

            </div>
          </section>
          {/* MARKETPLACE SECTION */}
          <section id="products" className="marketplace-section">

            <div className="section-heading">
              <p className="tagline">FRESH FROM OUR FARMERS</p>

              <h2>Explore Fresh Farm Produce</h2>

              <p>
                Discover quality agricultural produce directly
                from small-scale farmers.
              </p>
            </div>

           {/* PRODUCT SEARCH */}
            <div className="search-container">
              <input
                type="text"
                placeholder="Search for products, e.g. maize, bananas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <button type="button">Search</button>
            </div>

            {/* PRODUCT CATEGORIES */}
            <div className="categories">
              {categories.map(category => (
                <button
                  key={category}
                  className={`category ${
                    selectedCategory === category ? 'active' : ''
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            {loading && <p>Loading products...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && products.length === 0 && (
              <p>No products available at the moment.</p>
            )}

            {/* PRODUCT CARDS */}
            <div className="products-grid">

              {filteredProducts.map(product => (
                <div className="product-card" key={product.id}>

                 <div className="product-image">
                    {product.image
                      ? <img
                          src={product.image}
                          alt={product.name}
                        />
                      : getProductEmoji(product.category)}
                  </div>

                  <div className="product-info">

                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <p className="farmer-location">
                      📍 {product.location}
                    </p>
                    <p className={`stock-info ${
                      product.stock === 0
                        ? 'out-of-stock'
                        : product.stock <= 10
                        ? 'low-stock'
                        : ''
                    }`}>
                      {product.stock === 0
                        ? 'Out of Stock'
                        : product.stock <= 10
                        ? `Low Stock: ${product.stock} ${product.unit}`
                        : `Available: ${product.stock} ${product.unit}`}
                    </p>

                    <div className="product-bottom">

                      <h3>
                        KSh {product.price}
                        <small> / {product.unit}</small>
                      </h3>

                      <button
                        className={recentlyAdded === product.id ? 'added-btn' : ''}
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                      >
                        {product.stock === 0
                          ? 'Out of Stock'
                          : recentlyAdded === product.id
                          ? 'Added ✓'
                          : 'Add to Cart'}
                      </button>

                      <button
                        className="delete-product-btn"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        Delete Product
                      </button>

                    </div>

                  </div>

                </div>
              ))}

            </div>

           <div className="view-all">
              <button
                onClick={() => {
                  setSelectedCategory('All Products')
                  setSearchTerm('')
                  document.getElementById('products')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }}
              >
                Explore All Products →
              </button>
            </div>

                   </section>

          {/* ABOUT US SECTION */}
          <section id="about" className="about-section">
            <div className="about-container">

              <div className="about-heading">
                <p className="about-tagline">ABOUT SOKOCONNECT</p>
                <h2>Empowering Farmers, Connecting Markets</h2>

                <p>
                  SokoConnect is a digital marketplace that connects
                  small-scale farmers directly with buyers. We make it
                  easier for farmers to showcase their produce, reach
                  more customers and grow their businesses.
                </p>
              </div>

              <div className="about-cards">

                <div className="about-card">
                  <h3>Our Mission</h3>
                  <p>
                    To create better market opportunities for small-scale
                    farmers through accessible technology.
                  </p>
                </div>

                <div className="about-card">
                  <h3>Our Vision</h3>
                  <p>
                    A future where every farmer can access fair markets
                    and grow a sustainable business.
                  </p>
                </div>

                <div className="about-card">
                  <h3>What We Value</h3>
                  <p>
                    Fair opportunities, community empowerment,
                    transparency and sustainable agriculture.
                  </p>
                </div>

              </div>

            </div>
          </section>

        </main>
                  </div>
            }
        />

        <Route
          path="/checkout"
          element={
            <Checkout
              cartItems={cartItems}
              cartTotal={cartTotal}
            />
          }
        />

        <Route
          path="/add-product"
          element={
            <ProtectedRoute allowedRole="farmer">
                <AddProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-product/:id"
          element={
            <ProtectedRoute allowedRole="farmer">
                <EditProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/farmer-dashboard"
          element={
           <ProtectedRoute allowedRole="farmer">
                <FarmerDashboard />
           </ProtectedRoute>
          }
        />

        <Route
            path="/buyer-dashboard"
            element={
                <ProtectedRoute allowedRole="buyer">
                    <BuyerDashboard />
                </ProtectedRoute>
            }
        />

        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />

      

      </Routes>
    </BrowserRouter>
  )
}

export default App