import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMyProducts, deleteProduct } from '../services/productService'
import {
  getFarmerProfile,
  updateFarmerProfile
} from '../services/authService'
import FarmerOrders from '../components/FarmerOrders'


function FarmerDashboard() {
  const navigate = useNavigate()
  const handleLogout = () => {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userRole')

      window.dispatchEvent(new Event('authChanged'))

      navigate('/login')
  }

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    username: '',
    email: ''
  })
const handleProfileUpdate = async (e) => {
    e.preventDefault();

    try {
        const updatedProfile = await updateFarmerProfile(profileForm);

        setProfile(updatedProfile);
        setIsEditingProfile(false);

        alert('Profile updated successfully!');
    } catch (error) {
        console.error('Unable to update profile:', error);
        alert('Unable to update profile. Please try again.');
    }
};
  // const fetchProducts = async () => {
  //   try {
  //     const data = await getMyProducts()
  //     setProducts(data)
  //   } catch (error) {
  //     console.error('Unable to load products:', error)
  //   } finally {
  //     setLoading(false)
  //   }
  // }

useEffect(() => {
  const loadProducts = async () => {
    try {
      const data = await getMyProducts()
      setProducts(data)
    } catch (error) {
      console.error('Unable to load products:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadProfile = async () => {
    try {
      const data = await getFarmerProfile()
      setProfile(data)
    } catch (error) {
      console.error('Unable to load farmer profile:', error)
    } finally {
      setProfileLoading(false)
    }
  }

  // Load products and farmer profile
  loadProducts()
  loadProfile()

  window.addEventListener('productsUpdated', loadProducts)

  return () => {
    window.removeEventListener('productsUpdated', loadProducts)
  }
}, [])

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmDelete) return

    try {
      await deleteProduct(id)
      alert('Product deleted successfully!')
    } catch (error) {
      alert('Unable to delete product.')
      console.error(error)
    }
  }

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock),
    0
  )

  return (
    <div className="farmer-dashboard">

      <div className="dashboard-header">
        <div>
          <h1>Farmer Dashboard</h1>
          <div className="farmer-profile">
              {profileLoading ? (
                  <p>Loading profile...</p>
              ) : profile ? (
                  isEditingProfile ? (
                      <form onSubmit={handleProfileUpdate}>
                          <h3>Edit Your Profile</h3>

                          <label>Username</label>
                          <input
                              type="text"
                              value={profileForm.username}
                              onChange={(e) =>
                                  setProfileForm({
                                      ...profileForm,
                                      username: e.target.value
                                  })
                              }
                              required
                          />

                          <label>Email</label>
                          <input
                              type="email"
                              value={profileForm.email}
                              onChange={(e) =>
                                  setProfileForm({
                                      ...profileForm,
                                      email: e.target.value
                                  })
                              }
                              required
                          />

                          <button type="submit">Save Changes</button>

                          <button
                              type="button"
                              onClick={() => setIsEditingProfile(false)}
                          >
                              Cancel
                          </button>
                      </form>
                  ) : (
                      <div>
                          <h3>Welcome, {profile.username}!</h3>
                          <p>Email: {profile.email}</p>

                          <button
                              onClick={() => {
                                  setProfileForm({
                                      username: profile.username,
                                      email: profile.email
                                  });
                                  setIsEditingProfile(true);
                              }}
                              className="edit-profile-btn"
                          >
                              Edit Profile
                          </button>
                      </div>
                  )
              ) : (
                  <p>Unable to load farmer profile.</p>
              )}
          </div>
          <p>Manage your farm products and available stock.</p>
        </div>

       <div className="dashboard-actions">
            <Link to="/add-product" className="add-product-btn">
                + Add New Product
            </Link>

            <button onClick={handleLogout} className="logout-btn">
                Logout
            </button>
        </div>
      </div>

      <div className="dashboard-stats">

        <div className="stat-card">
          <h3>Total Products</h3>
          <p>{products.length}</p>
        </div>

        <div className="stat-card">
          <h3>Total Available Stock</h3>
          <p>{totalStock}</p>
        </div>

        <div className="stat-card">
          <h3>Out of Stock</h3>
          <p>{products.filter(product => product.stock === 0).length}</p>
        </div>

      </div>

      <div className="dashboard-products">
        <h2>My Products</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>You have not listed any products yet.</p>
        ) : (

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Price (KSh)</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>{product.location}</td>
                    <td>{product.price}</td>
                    <td>{product.stock} {product.unit}</td>

                    <td>
                      <Link
                        to={`/edit-product/${product.id}`}
                        className="edit-btn"
                      >
                        Edit
                      </Link>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        )}
        </div>

        <FarmerOrders />

      </div>
  )
  
}

export default FarmerDashboard