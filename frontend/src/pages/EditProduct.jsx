import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProducts, updateProduct } from '../services/productService'

function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState(null)
  const [image, setImage] = useState(null)
  const [currentImage, setCurrentImage] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const products = await getProducts()
        const product = products.find(
          item => String(item.id) === String(id)
        )

        if (!product) {
          setError('Product not found.')
          return
        }

        setFormData({
          name: product.name || '',
          description: product.description || '',
          category: product.category || 'Vegetables',
          location: product.location || '',
          price: product.price || '',
          stock: product.stock ?? '',
          unit: product.unit || 'kg',
        })

        setCurrentImage(product.image || '')
      } catch (err) {
        setError('Unable to load product details.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isSubmitting) return

    setIsSubmitting(true)
    setError('')
    setMessage('')

    try {
      await updateProduct(id, {
        ...formData,
        image: image,
        price: Number(formData.price),
        stock: Number(formData.stock),
      })

      setMessage('Product updated successfully!')

      setTimeout(() => {
        navigate('/farmer-dashboard')
      }, 1200)
    } catch (err) {
      setError('Unable to update product. Please check your details.')
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return <p>Loading product...</p>

  if (!formData) return <p>{error || 'Product not found.'}</p>

  return (
    <div className="add-product-page">
      <div className="add-product-container">

        <div className="add-product-heading">
          <span className="add-product-icon">✏️</span>
          <h1>Edit Product</h1>
          <p>
            Update your farm product details and keep your
            customers informed.
          </p>
        </div>

        {message && (
          <p className="success-message">{message}</p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        <form className="add-product-form" onSubmit={handleSubmit}>

          <div className="form-section-title">
            <h3>Product Information</h3>
            <p>Update the details of your farm produce.</p>
          </div>

          <div className="form-group">
            <label htmlFor="name">Product Name</label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="e.g. Fresh Red Tomatoes"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Current Product Image</label>

            {currentImage ? (
              <img
                src={currentImage}
                alt={formData.name}
                style={{
                  width: '150px',
                  height: '120px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  marginBottom: '12px',
                }}
              />
            ) : (
              <p>No image uploaded for this product.</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="image">Upload New Image</label>
            <input
              id="image"
              type="file"
              name="image"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0] || null)}
            />
            <small>
              Select a new image only if you want to replace the current one.
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe your product..."
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Cereals & Grains">Cereals & Grains</option>
                <option value="Eggs">Eggs</option>
                <option value="Poultry">Poultry</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location">Farm Location</label>
              <input
                id="location"
                type="text"
                name="location"
                placeholder="e.g. Kagumo, Kirinyaga"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-section-title">
            <h3>Pricing & Availability</h3>
            <p>Update your selling price and available quantity.</p>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price (KSh)</label>
              <input
                id="price"
                type="number"
                name="price"
                min="0.01"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stock">Available Stock</label>
              <input
                id="stock"
                type="number"
                name="stock"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="unit">Selling Unit</label>
            <input
              id="unit"
              type="text"
              name="unit"
              placeholder="e.g. kg, bag, crate"
              value={formData.unit}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className={`add-product-submit ${isSubmitting ? 'loading' : ''}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="button-spinner"></span>
                Saving Changes...
              </>
            ) : (
              'Save Changes'
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('/farmer-dashboard')}
            style={{
              width: '100%',
              marginTop: '10px',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              background: '#ffffff',
              cursor: 'pointer',
              fontSize: '15px',
            }}
          >
            Cancel
          </button>

        </form>
      </div>
    </div>
  )
}

export default EditProduct