import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./owner.css";

function OwnerDashboard({ shop, shopName }) {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalSales: 0
    });

    const [productForm, setProductForm] = useState({
        name: "",
        description: "",
        price: "",
        image: "",
        stock: "0"
    });

    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("ownerToken");

    async function apiRequest(url, options = {}) {
        const response = await fetch(
            `http://localhost:5000/api/owner-dashboard${url}`,
            {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    ...(options.headers || {})
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    }

    async function loadDashboard() {
        if (!token) {
            navigate(`/${shop}-owner-login`);
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const [productData, orderData, statsData] = await Promise.all([
                apiRequest("/products"),
                apiRequest("/orders"),
                apiRequest("/stats")
            ]);

            setProducts(productData);
            setOrders(orderData);
            setStats(statsData);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const owner = JSON.parse(localStorage.getItem("owner") || "null");

        if (!token || !owner || owner.shop !== shop) {
            navigate(`/${shop}-owner-login`);
            return;
        }

        loadDashboard();
    }, [shop]);

    function handleFormChange(event) {
        setProductForm({
            ...productForm,
            [event.target.name]: event.target.value
        });
    }

    async function handleProductSubmit(event) {
        event.preventDefault();

        try {
            const url = editingId
                ? `/products/${editingId}`
                : "/products";

            const method = editingId ? "PUT" : "POST";

            await apiRequest(url, {
                method,
                body: JSON.stringify(productForm)
            });

            setMessage(
                editingId
                    ? "Product updated successfully!"
                    : "Product added successfully!"
            );

            resetForm();
            await loadDashboard();

        } catch (error) {
            setMessage(error.message);
        }
    }

    function resetForm() {
        setProductForm({
            name: "",
            description: "",
            price: "",
            image: "",
            stock: "0"
        });
        setEditingId(null);
    }

    function editProduct(product) {
        setProductForm({
            name: product.name,
            description: product.description,
            price: product.price,
            image: product.image || "",
            stock: product.stock ?? 0
        });

        setEditingId(product._id);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function deleteProduct(id) {
        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {
            await apiRequest(`/products/${id}`, {
                method: "DELETE"
            });

            setMessage("Product deleted successfully!");
            await loadDashboard();

        } catch (error) {
            setMessage(error.message);
        }
    }

    async function updateOrderStatus(orderId, itemId, status) {
        try {
            await apiRequest(
                `/orders/${orderId}/items/${itemId}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status })
                }
            );

            setMessage("Order status updated successfully!");
            await loadDashboard();

        } catch (error) {
            setMessage(error.message);
        }
    }

    function logout() {
        localStorage.removeItem("ownerToken");
        localStorage.removeItem("owner");
        navigate(`/${shop}-owner-login`);
    }

    if (loading) {
        return (
            <div className="owner-dashboard owner-loading">
                <h2>Loading dashboard...</h2>
            </div>
        );
    }

    const messageIsSuccess = /successfully/i.test(message);

    return (
        <div className="owner-dashboard">
            <header className="owner-nav">
                <div className="owner-nav-brand">
                    <div className="owner-nav-logo">B</div>
                    <div className="owner-nav-title">
                        <strong>BIZ Marketplace</strong>
                        <span>Owner Portal</span>
                    </div>
                </div>

                <div className="owner-nav-actions">
                    <button
                        className="owner-btn owner-btn-ghost"
                        onClick={loadDashboard}
                    >
                        Refresh Dashboard
                    </button>

                    <button
                        className="owner-btn owner-btn-logout"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="owner-container">
                <section className="owner-page-head">
                    <h1>{shopName} Owner Dashboard</h1>
                    <p>Manage your products and customer orders in one place.</p>
                </section>

                {message && (
                    <div
                        className={
                            messageIsSuccess
                                ? "owner-alert owner-alert-success"
                                : "owner-alert"
                        }
                    >
                        {message}
                    </div>
                )}

                <section className="owner-section">
                    <h2 className="owner-section-title">Sales Overview</h2>

                    <div className="owner-stats">
                        <div className="owner-card owner-stat-card owner-stat-products">
                            <div className="owner-stat-icon">📦</div>
                            <div>
                                <div className="owner-stat-label">Total Products</div>
                                <div className="owner-stat-value">{stats.totalProducts}</div>
                            </div>
                        </div>

                        <div className="owner-card owner-stat-card owner-stat-orders">
                            <div className="owner-stat-icon">🧾</div>
                            <div>
                                <div className="owner-stat-label">Total Orders</div>
                                <div className="owner-stat-value">{stats.totalOrders}</div>
                            </div>
                        </div>

                        <div className="owner-card owner-stat-card owner-stat-sales">
                            <div className="owner-stat-icon">💰</div>
                            <div>
                                <div className="owner-stat-label">Total Sales</div>
                                <div className="owner-stat-value">
                                    ₹{Number(stats.totalSales || 0).toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="owner-section">
                    <h2 className="owner-section-title">
                        {editingId ? "Edit Product" : "Add New Product"}
                    </h2>

                    <form
                        className="owner-card owner-form"
                        onSubmit={handleProductSubmit}
                    >
                        <div className="owner-form-grid">
                            <label className="owner-field">
                                <span>Product Name</span>
                                <input
                                    name="name"
                                    value={productForm.name}
                                    onChange={handleFormChange}
                                    placeholder="Enter product name"
                                    required
                                />
                            </label>

                            <label className="owner-field">
                                <span>Price (₹)</span>
                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    value={productForm.price}
                                    onChange={handleFormChange}
                                    placeholder="Enter price"
                                    required
                                />
                            </label>

                            <label className="owner-field owner-field-full">
                                <span>Description</span>
                                <textarea
                                    name="description"
                                    value={productForm.description}
                                    onChange={handleFormChange}
                                    placeholder="Enter product description"
                                    required
                                />
                            </label>

                            <label className="owner-field">
                                <span>Image URL</span>
                                <input
                                    name="image"
                                    value={productForm.image}
                                    onChange={handleFormChange}
                                    placeholder="Enter product image URL"
                                />
                            </label>

                            <label className="owner-field">
                                <span>Stock</span>
                                <input
                                    type="number"
                                    name="stock"
                                    min="0"
                                    step="1"
                                    value={productForm.stock}
                                    onChange={handleFormChange}
                                    required
                                />
                            </label>
                        </div>

                        <div className="owner-form-actions">
                            <button
                                type="submit"
                                className="owner-btn owner-btn-primary"
                            >
                                {editingId ? "Update Product" : "Add Product"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="owner-btn owner-btn-secondary"
                                    onClick={resetForm}
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="owner-section">
                    <h2 className="owner-section-title">Manage Products</h2>

                    {products.length === 0 ? (
                        <div className="owner-empty">
                            <p>No products found in this shop.</p>
                        </div>
                    ) : (
                        <div className="owner-products">
                            {products.map(product => (
                                <div
                                    key={product._id}
                                    className="owner-card owner-product-card"
                                >
                                    {product.image && (
                                        <div className="owner-product-media">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                            />
                                        </div>
                                    )}

                                    <div className="owner-product-body">
                                        <h3>{product.name}</h3>
                                        <p className="owner-product-desc">
                                            {product.description}
                                        </p>

                                        <div className="owner-product-meta">
                                            <span className="owner-price">
                                                ₹{product.price}
                                            </span>
                                            <span
                                                className={
                                                    Number(product.stock) <= 0
                                                        ? "owner-chip owner-chip-out"
                                                        : Number(product.stock) <= 5
                                                            ? "owner-chip owner-chip-low"
                                                            : "owner-chip"
                                                }
                                            >
                                                Stock: {product.stock}
                                            </span>
                                        </div>

                                        <div className="owner-product-actions">
                                            <button
                                                className="owner-btn owner-btn-edit"
                                                onClick={() => editProduct(product)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="owner-btn owner-btn-danger"
                                                onClick={() => deleteProduct(product._id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="owner-section">
                    <h2 className="owner-section-title">Customer Orders</h2>

                    {orders.length === 0 ? (
                        <div className="owner-empty">
                            <p>No orders received yet.</p>
                        </div>
                    ) : (
                        <div className="owner-orders">
                            {orders.map(order => (
                                <div
                                    key={order._id}
                                    className="owner-card owner-order-card"
                                >
                                    <div className="owner-order-head">
                                        <div>
                                            <h3 className="owner-order-id">
                                                Order ID: {order._id}
                                            </h3>

                                            <div className="owner-order-info">
                                                <span>
                                                    Customer:{" "}
                                                    <strong>
                                                        {order.customer?.name || "Customer"}
                                                    </strong>
                                                </span>
                                                <span>
                                                    Email:{" "}
                                                    <strong>
                                                        {order.customer?.email || "Not available"}
                                                    </strong>
                                                </span>
                                                <span>
                                                    Date:{" "}
                                                    <strong>
                                                        {new Date(order.createdAt).toLocaleString()}
                                                    </strong>
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="owner-table-wrap">
                                        <table className="owner-table">
                                            <thead>
                                                <tr>
                                                    <th>Product</th>
                                                    <th>Quantity</th>
                                                    <th>Price</th>
                                                    <th>Status</th>
                                                    <th>Update Status</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {order.items.map(item => {
                                                    const itemStatus = item.status || "Placed";

                                                    return (
                                                        <tr key={item._id}>
                                                            <td
                                                                data-label="Product"
                                                                className="owner-cell-product"
                                                            >
                                                                {item.name}
                                                            </td>

                                                            <td data-label="Quantity">
                                                                {item.quantity}
                                                            </td>

                                                            <td data-label="Price">
                                                                ₹{item.price}
                                                            </td>

                                                            <td data-label="Status">
                                                                <span
                                                                    className={`owner-status owner-status-${itemStatus.toLowerCase()}`}
                                                                >
                                                                    {itemStatus}
                                                                </span>
                                                            </td>

                                                            <td data-label="Update Status">
                                                                <select
                                                                    className="owner-select"
                                                                    value={itemStatus}
                                                                    onChange={(event) =>
                                                                        updateOrderStatus(
                                                                            order._id,
                                                                            item._id,
                                                                            event.target.value
                                                                        )
                                                                    }
                                                                >
                                                                    <option value="Placed">Placed</option>
                                                                    <option value="Processing">Processing</option>
                                                                    <option value="Shipped">Shipped</option>
                                                                    <option value="Delivered">Delivered</option>
                                                                    <option value="Cancelled">Cancelled</option>
                                                                </select>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default OwnerDashboard;
