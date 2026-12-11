
import { Link, useLocation } from "react-router-dom";

function Confirmation() {
    const location = useLocation();
    const order = location.state?.order;

    return (
        <div className="shops">
            <h1>Order Placed Successfully! 🎉</h1>

            <p>Thank you for shopping with BIZ Marketplace.</p>

            {order && (
                <>
                    <h2>Order Details</h2>
                    <p>Order ID: {order._id}</p>
                    <p>Total Amount: ₹{order.totalAmount}</p>
                    <p>Status: {order.status}</p>

                    <h3>Items Ordered</h3>

                    {order.items.map((item, index) => (
                        <div className="shop-card" key={index}>
                            <h4>{item.name}</h4>
                            <p>Quantity: {item.quantity}</p>
                            <p>Price: ₹{item.price}</p>
                            <p>Shop: {item.shop}</p>
                        </div>
                    ))}
                </>
            )}

            <Link to="/">
                <button>Back to Shopping</button>
            </Link>
        </div>
    );
}

export default Confirmation;
