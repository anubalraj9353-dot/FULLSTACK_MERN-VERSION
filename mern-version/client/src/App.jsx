
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Cart from "./pages/Cart";
import Confirmation from "./pages/Confirmation";

import ElectronicsOwnerLogin from "./owners/ElectronicsOwnerLogin";
import GroceryOwnerLogin from "./owners/GroceryOwnerLogin";
import ClothingOwnerLogin from "./owners/ClothingOwnerLogin";

import ElectronicsOwnerDashboard from "./owners/ElectronicsOwnerDashboard";
import GroceryOwnerDashboard from "./owners/GroceryOwnerDashboard";
import ClothingOwnerDashboard from "./owners/ClothingOwnerDashboard";

import { useEffect, useState } from "react";


function ProtectedRoute({ children }) {
  const token = localStorage.getItem("customerToken");

  return token ? children : <Navigate to="/login" />;
}


// Protect owner dashboards and check the assigned shop
function OwnerProtectedRoute({ children, shop }) {
  const token = localStorage.getItem("ownerToken");

  let owner = {};

  try {
    owner = JSON.parse(localStorage.getItem("owner")) || {};
  } catch {
    owner = {};
  }

  if (!token || owner.shop !== shop) {
    return <Navigate to={`/${shop}-owner-login`} />;
  }

  return children;
}


function HomePage() {
  const navigate = useNavigate();

  const shops = [
    {
      name: "Electronics Shop",
      description: "Explore mobiles, laptops and electronic accessories.",
      icon: "💻",
      path: "/electronics"
    },
    {
      name: "Grocery Shop",
      description: "Shop for fresh groceries and daily essentials.",
      icon: "🛒",
      path: "/grocery"
    },
    {
      name: "Clothing Shop",
      description: "Discover fashionable clothes for everyone.",
      icon: "👕",
      path: "/clothing"
    }
  ];

  function logout() {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customer");
    localStorage.removeItem("cart");
    navigate("/login");
  }

  return (
    <div className="homepage">
      <header className="navbar">
        <h2>BIZ Marketplace</h2>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/account">My Account</Link>
          <Link to="/cart">My Cart</Link>
          <button onClick={logout}>Logout</button>
        </nav>
      </header>

      <section className="welcome">
        <h1>Welcome to BIZ Marketplace</h1>
        <p>One marketplace. Three independent shops.</p>
      </section>

      <section className="shops">
        <h2>Explore Our Shops</h2>
        <div className="shop-container">
          {shops.map((shop) => (
            <div className="shop-card" key={shop.name}>
              <div className="shop-icon">{shop.icon}</div>
              <h3>{shop.name}</h3>
              <p>{shop.description}</p>
              <Link to={shop.path}>
                <button>Explore Shop</button>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


function AccountPage() {
  const customer = JSON.parse(localStorage.getItem("customer")) || {};

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("customerToken");

    fetch("http://localhost:5000/api/orders/my-orders", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load orders.");
        }

        setOrders(data);
      })
      .catch((error) => {
        setError(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="shops">
      <h1>My Account</h1>

      <h2>Customer Details</h2>
      <p>Name: {customer.name || "Not available"}</p>
      <p>Email: {customer.email || "Not available"}</p>

      <hr />

      <h2>My Order History</h2>

      {loading ? (
        <p>Loading your orders...</p>
      ) : error ? (
        <p>{error}</p>
      ) : orders.length === 0 ? (
        <p>You have not placed any orders yet.</p>
      ) : (
        orders.map((order) => (
          <div className="shop-card" key={order._id}>
            <h3>Order ID: {order._id}</h3>

            <p>
              Date: {new Date(order.createdAt).toLocaleDateString()}
            </p>

            <p>Status: {order.status}</p>

            <h4>Products:</h4>

            {order.items.map((item, index) => (
              <p key={index}>
                {item.name} — Quantity: {item.quantity} — ₹{item.price}
                {" — Status: "}{item.status || "Placed"}
              </p>
            ))}

            <h3>Total: ₹{order.totalAmount}</h3>
          </div>
        ))
      )}

      <p>
        <Link to="/">Back to Shopping</Link>
      </p>
    </div>
  );
}


function ShopPage({ shopName, shopId }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:5000/api/products/${shopId}`)
      .then((response) => response.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching products:", error);
        setLoading(false);
      });
  }, [shopId]);

  function addToCart(product) {
    const existingCart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = existingCart.find(
      (item) => item._id === product._id
    );

    let updatedCart;

    if (existingProduct) {
      updatedCart = existingCart.map((item) =>
        item._id === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedCart = [...existingCart, { ...product, quantity: 1 }];
    }

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    alert(`${product.name} added to cart!`);
  }

  return (
    <div className="homepage">
      <h1>{shopName}</h1>
      <Link to="/">Back to Home</Link>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="shop-container">
          {products.map((product) => (
            <div className="shop-card" key={product._id}>
              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: "100%",
                  height: "180px",
                  objectFit: "cover"
                }}
              />
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <h3>₹{product.price}</h3>
              <p>Stock: {product.stock}</p>
              <button onClick={() => addToCart(product)}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/electronics"
          element={
            <ProtectedRoute>
              <ShopPage shopName="Electronics Shop" shopId="electronics" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/grocery"
          element={
            <ProtectedRoute>
              <ShopPage shopName="Grocery Shop" shopId="grocery" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/clothing"
          element={
            <ProtectedRoute>
              <ShopPage shopName="Clothing Shop" shopId="clothing" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

        <Route
          path="/order-confirmation"
          element={
            <ProtectedRoute>
              <Confirmation />
            </ProtectedRoute>
          }
        />

        {/* Separate owner login pages */}
        <Route
          path="/electronics-owner-login"
          element={<ElectronicsOwnerLogin />}
        />

        <Route
          path="/grocery-owner-login"
          element={<GroceryOwnerLogin />}
        />

        <Route
          path="/clothing-owner-login"
          element={<ClothingOwnerLogin />}
        />

        {/* Separate protected owner dashboards */}
        <Route
          path="/electronics-owner-dashboard"
          element={
            <OwnerProtectedRoute shop="electronics">
              <ElectronicsOwnerDashboard />
            </OwnerProtectedRoute>
          }
        />

        <Route
          path="/grocery-owner-dashboard"
          element={
            <OwnerProtectedRoute shop="grocery">
              <GroceryOwnerDashboard />
            </OwnerProtectedRoute>
          }
        />

        <Route
          path="/clothing-owner-dashboard"
          element={
            <OwnerProtectedRoute shop="clothing">
              <ClothingOwnerDashboard />
            </OwnerProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
