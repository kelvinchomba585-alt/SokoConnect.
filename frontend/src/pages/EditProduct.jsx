import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProducts, updateProduct } from '../services/productService'

function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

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
          name: product.name,
          description: product.description,
          category: product.category,
          location: product.location,
          price: product.price,
          stock: product.stock,
          unit: product.unit,
        })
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
    setError('')

    try {
      await updateProduct(id, {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      })

      alert('Product updated successfully!')
      navigate('/')
    } catch (err) {
      setError('Unable to update product. Please check your details.')
      console.error(err)
    }
  }

  if (loading) return <p>Loading product...</p>

  if (!formData) return <p>{error || 'Product not found.'}</p>

  return (
    <div className="add-product-page">
      <h1>Edit Product</h1>
      <p>Update your farm product details.</p>

      {error && <p className="error-message">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Product Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
        />

        <label>Category</label>
        <select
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

        <label>Location</label>
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <label>Price (KSh)</label>
        <input
          type="number"
          name="price"
          min="0.01"
          step="0.01"
          value={formData.price}
          onChange={handleChange}
          required
        />

        <label>Available Stock</label>
        <input
          type="number"
          name="stock"
          min="0"
          value={formData.stock}
          onChange={handleChange}
          required
        />

        <label>Unit</label>
        <input
          type="text"
          name="unit"
          value={formData.unit}
          onChange={handleChange}
          required
        />

        <button type="submit">Save Changes</button>
      </form>
    </div>
  )
}

export default EditProduct