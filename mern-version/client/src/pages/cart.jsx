
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(
        JSON.parse(localStorage.getItem("cart")) || []
    );

    const [placingOrder, setPlacingOrder] = useState(false);
    const [message, setMessage] = useState("");

    function updateQuantity(id, change) {
        const updatedCart = cart
            .map((item) =>
                item._id === id
                    ? { ...item, quantity: item.quantity + change }
                    : item
            )
            .filter((item) => item.quantity > 0);

        setCart(updatedCart);
        localStorage.setItem("cart", JSON.stringify(updatedCart));
    }

    function removeItem(id) {
        const updatedCart = cart.filter((item) => item._id !== id);

        setCart(updatedCart);
        localStorage.setItem("cart", JSON.stringify(updatedCart));
    }

    async function placeOrder() {
        if (cart.length === 0) {
            setMessage("Your cart is empty.");
            return;
        }

        const token = localStorage.getItem("customerToken");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setPlacingOrder(true);
            setMessage("");

            const response = await fetch("http://localhost:5000/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ items: cart })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to place order.");
            }

            localStorage.removeItem("cart");

            navigate("/order-confirmation", {
                state: { order: data.order }
            });

        } catch (error) {
            setMessage(error.message);
        } finally {
            setPlacingOrder(false);
        }
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <div className="shops">
            <h1>My Cart 🛒</h1>

            {cart.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                <>
                    {cart.map((item) => (
                        <div className="shop-card" key={item._id}>
                            <img
                                src={item.image}
                                alt={item.name}
                                width="150"
                            />

                            <h3>{item.name}</h3>
                            <p>Price: ₹{item.price}</p>

                            <button onClick={() => updateQuantity(item._id, -1)}>
                                -
                            </button>

                            <span> {item.quantity} </span>

                            <button onClick={() => updateQuantity(item._id, 1)}>
                                +
                            </button>

                            <p>
                                Subtotal: ₹{item.price * item.quantity}
                            </p>

                            <button onClick={() => removeItem(item._id)}>
                                Remove
                            </button>
                        </div>
                    ))}

                    <h2>Total: ₹{total}</h2>

                    <button
                        onClick={placeOrder}
                        disabled={placingOrder}
                    >
                        {placingOrder ? "Placing Order..." : "Proceed to Checkout"}
                    </button>
                </>
            )}

            {message && <p>{message}</p>}

            <p>
                <Link to="/">Back to Shopping</Link>
            </p>
        </div>
    );
}

export default Cart;
