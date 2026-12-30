
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const initialForm = {
  product_name: "",
  description: "",
  price: "",
  sale_price: "",
  stock: "",
  category_id: "",
  brand_id: "",
  image_url: "",
};

function AdminProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Image manager states
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productImages, setProductImages] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [isPrimary, setIsPrimary] = useState(true);
  const [imageLoading, setImageLoading] = useState(false);

  const loadData = async () => {
    try {
      const [productRes, categoryRes, brandRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/brands"),
      ]);

      setProducts(productRes.data.products || []);
      setCategories(categoryRes.data.categories || []);
      setBrands(brandRes.data.brands || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (user?.role !== "admin") {
      setError("Access denied. Admin account required.");
      setLoading(false);
      return;
    }

    loadData();
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const payload = {
      ...form,
      price: Number(form.price),
      sale_price: form.sale_price === "" ? null : Number(form.sale_price),
      stock: Number(form.stock),
      category_id: Number(form.category_id),
      brand_id: Number(form.brand_id),
      image_url: form.image_url.trim() || null,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setMessage("Product updated successfully!");
      } else {
        await api.post("/products", payload);
        setMessage("Product added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    const category = categories.find(
      (item) => item.category_name === product.category_name
    );

    const brand = brands.find(
      (item) => item.brand_name === product.brand_name
    );

    setEditingId(product.product_id);

    setForm({
      product_name: product.product_name || "",
      description: product.description || "",
      price: product.price || "",
      sale_price: product.sale_price ?? "",
      stock: product.stock ?? "",
      category_id: String(category?.category_id || product.category_id || ""),
      brand_id: String(brand?.brand_id || product.brand_id || ""),
      image_url: product.image_url || "",
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted successfully!");
      setError("");

      if (selectedProduct?.product_id === id) {
        closeImageManager();
      }

      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete product.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setError("");
  };

  // Open image manager
  const openImageManager = async (product) => {
    setSelectedProduct(product);
    setProductImages([]);
    setImageUrl("");
    setIsPrimary(true);
    setError("");
    setMessage("");

    await loadProductImages(product.product_id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Load product images
  const loadProductImages = async (productId) => {
    setImageLoading(true);

    try {
      const response = await api.get(`/product-images/${productId}`);
      setProductImages(response.data.images || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load product images."
      );
    } finally {
      setImageLoading(false);
    }
  };

  // Add new image
  const handleAddImage = async (e) => {
    e.preventDefault();

    if (!selectedProduct || !imageUrl.trim()) {
      setError("Please enter an image URL.");
      return;
    }

    setImageLoading(true);
    setError("");
    setMessage("");

    try {
      await api.post(
        `/product-images/${selectedProduct.product_id}`,
        {
          image_url: imageUrl.trim(),
          is_primary: isPrimary,
        }
      );

      setImageUrl("");
      setIsPrimary(false);
      setMessage("Product image added successfully!");

      await loadProductImages(selectedProduct.product_id);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add product image."
      );
    } finally {
      setImageLoading(false);
    }
  };

  // Delete image
  const handleDeleteImage = async (imageId) => {
    if (!window.confirm("Delete this product image?")) {
      return;
    }

    try {
      await api.delete(
        `/product-images/${selectedProduct.product_id}/${imageId}`
      );

      setMessage("Image deleted successfully!");
      setError("");

      await loadProductImages(selectedProduct.product_id);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete image."
      );
    }
  };

  const closeImageManager = () => {
    setSelectedProduct(null);
    setProductImages([]);
    setImageUrl("");
    setMessage("");
    setError("");
  };

  if (loading) {
    return <div className="p-10 text-center">Loading products...</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-6xl">

        <div className="mb-10">
          <p className="mb-2 text-xs tracking-[3px] text-[#987b5d]">
            LUMIÈRE ADMINISTRATION
          </p>
          <h1 className="font-serif text-4xl text-[#29251f]">
            Manage Products
          </h1>
        </div>

        {message && (
          <p className="mb-5 border border-green-200 bg-white p-4 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-5 border border-red-200 bg-white p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* IMAGE MANAGEMENT PANEL */}
        {selectedProduct && (
          <section className="mb-12 border border-[#e5ddd2] bg-white p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-xs tracking-[2px] text-[#987b5d]">
                  PRODUCT GALLERY
                </p>
                <h2 className="font-serif text-2xl text-[#29251f]">
                  {selectedProduct.product_name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage all images of this product.
                </p>
              </div>

              <button
                type="button"
                onClick={closeImageManager}
                className="border border-[#29251f] px-5 py-2 text-xs tracking-wider"
              >
                CLOSE
              </button>
            </div>

            <form onSubmit={handleAddImage} className="mb-8">
              <label className="mb-2 block text-sm font-medium">
                Add New Image URL
              </label>

              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                required
                className="w-full border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d]"
              />

              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="New image preview"
                  className="mt-4 h-32 w-32 border border-[#e5ddd2] object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  onLoad={(e) => {
                    e.currentTarget.style.display = "block";
                  }}
                />
              )}

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                  className="h-4 w-4 accent-[#987b5d]"
                />
                Set this as the primary image
              </label>

              <button
                type="submit"
                disabled={imageLoading}
                className="mt-5 bg-[#29251f] px-7 py-3 text-xs tracking-[2px] text-white hover:bg-[#8b7967] disabled:opacity-50"
              >
                {imageLoading ? "PLEASE WAIT..." : "ADD IMAGE"}
              </button>
            </form>

            <div className="border-t border-[#e5ddd2] pt-6">
              <h3 className="mb-5 font-serif text-xl">
                Existing Images ({productImages.length})
              </h3>

              {imageLoading && (
                <p className="text-sm text-gray-500">Loading images...</p>
              )}

              {!imageLoading && productImages.length === 0 && (
                <p className="text-sm text-gray-500">
                  No gallery images added yet.
                </p>
              )}

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {productImages.map((image) => (
                  <div
                    key={image.image_id}
                    className="border border-[#e5ddd2] bg-[#faf8f4] p-3"
                  >
                    <img
                      src={image.image_url}
                      alt={selectedProduct.product_name}
                      className="h-32 w-full bg-white object-contain"
                    />

                    {image.is_primary === 1 || image.is_primary === true ? (
                      <p className="mt-3 text-center text-xs font-medium text-green-700">
                        PRIMARY IMAGE
                      </p>
                    ) : (
                      <p className="mt-3 text-center text-xs text-gray-500">
                        GALLERY IMAGE
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteImage(image.image_id)}
                      className="mt-3 w-full border border-red-200 py-2 text-xs text-red-600 hover:bg-red-50"
                    >
                      DELETE IMAGE
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ADD / EDIT PRODUCT FORM */}
        <form
          onSubmit={handleSubmit}
          className="mb-12 border border-[#e5ddd2] bg-white p-6 sm:p-8"
        >
          <h2 className="mb-6 font-serif text-2xl">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">

            <input
              name="product_name"
              value={form.product_name}
              onChange={handleChange}
              placeholder="Product Name"
              required
              className="border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d]"
            />

            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="Regular Price"
              min="0.01"
              step="0.01"
              required
              className="border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d]"
            />

            <input
              type="number"
              name="sale_price"
              value={form.sale_price}
              onChange={handleChange}
              placeholder="Sale Price (Optional)"
              min="0"
              step="0.01"
              className="border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d]"
            />

            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              placeholder="Stock Quantity"
              min="0"
              required
              className="border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d]"
            />

            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              required
              className="border border-[#ded5c9] bg-white p-3 text-sm"
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option
                  key={category.category_id}
                  value={category.category_id}
                >
                  {category.category_name}
                </option>
              ))}
            </select>

            <select
              name="brand_id"
              value={form.brand_id}
              onChange={handleChange}
              required
              className="border border-[#ded5c9] bg-white p-3 text-sm"
            >
              <option value="">Select Brand</option>
              {brands.map((brand) => (
                <option key={brand.brand_id} value={brand.brand_id}>
                  {brand.brand_name}
                </option>
              ))}
            </select>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Product Description"
              rows={4}
              className="border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d] sm:col-span-2"
            />

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[#29251f]">
                Main Product Image URL
              </label>

              <input
                type="url"
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                placeholder="https://example.com/product-image.jpg"
                className="w-full border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d]"
              />

              <p className="mt-2 text-xs text-gray-500">
                This is the product's main listing image. Additional gallery
                images can be managed separately below.
              </p>

              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Product preview"
                  className="mt-4 h-40 w-40 border border-[#e5ddd2] bg-[#faf8f4] object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  onLoad={(e) => {
                    e.currentTarget.style.display = "block";
                  }}
                />
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#29251f] px-8 py-3 text-xs tracking-[2px] text-white hover:bg-[#8b7967] disabled:opacity-50"
            >
              {saving
                ? "SAVING..."
                : editingId
                ? "UPDATE PRODUCT"
                : "ADD PRODUCT"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="border border-[#29251f] px-8 py-3 text-xs tracking-[2px]"
              >
                CANCEL
              </button>
            )}
          </div>
        </form>

        {/* ALL PRODUCTS */}
        <div>
          <h2 className="mb-6 font-serif text-2xl">
            All Products ({products.length})
          </h2>

          <div className="overflow-x-auto border border-[#e5ddd2] bg-white">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-[#f0ebe4]">
                <tr>
                  <th className="p-4">Image</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.product_id}
                    className="border-t border-[#eee6dc]"
                  >
                    <td className="p-4">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.product_name}
                          className="h-14 w-14 object-contain"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center bg-[#f5f1eb] text-xs text-gray-400">
                          No Image
                        </div>
                      )}
                    </td>

                    <td className="p-4 font-medium">
                      {product.product_name}
                    </td>

                    <td className="p-4">{product.brand_name}</td>

                    <td className="p-4">
                      Rs. {Number(product.price).toLocaleString("en-PK")}
                    </td>

                    <td className="p-4">{product.stock}</td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          className="text-[#987b5d] underline"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => openImageManager(product)}
                          className="font-medium text-blue-700 underline"
                        >
                          Manage Images
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product.product_id)}
                          className="text-red-600 underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500">
                      No products available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default AdminProducts;
