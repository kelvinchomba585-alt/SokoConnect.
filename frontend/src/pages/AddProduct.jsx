import { useState } from 'react'
import { addProduct } from '../services/productService'

function AddProduct() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Vegetables',
    location: 'Kagumo, Kirinyaga',
    price: '',
    stock: '',
    unit: 'kg',
  })

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [image, setImage] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageError, setImageError] = useState('')
  const [imagePreview, setImagePreview] = useState('')
  

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

 const handleImageChange = (e) => {
    const selectedFile = e.target.files[0]

    setImageError('')
    setImage(null)
    setImagePreview('')

    if (!selectedFile) return

    if (!selectedFile.type.startsWith('image/')) {
        setImageError('Please select a valid image file.')
        e.target.value = ''
        return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
        setImageError('Image size must not exceed 5 MB.')
        e.target.value = ''
        return
    }

    setImage(selectedFile)

    const reader = new FileReader()

    reader.onload = () => {
        setImagePreview(reader.result)
    }

    reader.readAsDataURL(selectedFile)
}
const handleSubmit = async (e) => {
    e.preventDefault()

    if (isSubmitting || imageError) return

    setIsSubmitting(true)
    setMessage('')
    setError('')

    try {
      const product = {
        ...formData,
        image: image,
        price: Number(formData.price),
        stock: Number(formData.stock),
      }

      await addProduct(product)

      setMessage('Product added successfully!')

      setFormData({
        name: '',
        description: '',
        category: 'Vegetables',
        location: 'Kagumo, Kirinyaga',
        price: '',
        stock: '',
        unit: 'kg',
      })
      setImage(null)
    } catch (err) {
      setError('Unable to add product. Please check your details.')
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="add-product-page">
      <div className="add-product-container">

        <div className="add-product-heading">
          <span className="add-product-icon">🌱</span>
          <h1>Add a New Product</h1>
          <p>
            Share your fresh farm produce with customers
            across SokoConnect.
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
            <p>Tell customers about your farm produce.</p>
          </div>

          <div className="form-group">
              <label htmlFor="image">Product Image</label>

              <input
                  id="image"
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleImageChange}
              />

              <small>Upload a clear photo of your farm produce (maximum 5 MB).</small>

              {imageError && (
                  <p className="error-message">{imageError}</p>
              )}

              {imagePreview && (
                  <div style={{ marginTop: '15px' }}>
                      <p>Image Preview:</p>
                      <img
                          src={imagePreview}
                          alt="Product preview"
                          style={{
                              width: '180px',
                              height: '140px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                          }}
                      />
                  </div>
              )}
          </div>

          <div className="form-group">
            <label htmlFor="image">Product Image</label>
            <input
              id="image"
              type="file"
              name="image"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
            />
            <small>Upload a clear photo of your farm produce.</small>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe your product..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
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
            <p>Set your selling price and available quantity.</p>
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
                placeholder="e.g. 80"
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
                placeholder="e.g. 50"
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
                Adding Product...
              </>
            ) : (
              '+ Add Product'
            )}
          </button>

        </form>
      </div>
    </div>
  )
}

export default AddProduct