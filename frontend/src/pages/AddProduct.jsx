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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      const product = {
        ...formData,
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
    } catch (err) {
      setError('Unable to add product. Please check your details.')
      console.error(err)
    }
  }

  return (
    <div className="add-product-page">
      <h1>Add a New Product</h1>
      <p>Enter the details of the farm produce you want to sell.</p>

      {message && <p className="success-message">{message}</p>}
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

        <button type="submit">Add Product</button>
      </form>
    </div>
  )
}

export default AddProduct