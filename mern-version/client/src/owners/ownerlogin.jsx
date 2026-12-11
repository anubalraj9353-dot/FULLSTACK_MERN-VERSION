import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./owner.css";

function OwnerLogin({ shop, shopName }) {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();
        setMessage("");

        try {
            setLoading(true);

            const response = await fetch(
                "http://localhost:5000/api/owners/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password, shop })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            localStorage.setItem("ownerToken", data.token);
            localStorage.setItem("owner", JSON.stringify(data.owner));

            navigate(`/${shop}-owner-dashboard`);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="owner-login-page">
            <div className="owner-login-card">

                <div className="owner-login-logo">
                    <div className="owner-logo-icon">B</div>
                    <h2>BIZ Marketplace</h2>
                    <p>OWNER MANAGEMENT PORTAL</p>
                </div>

                <div className="owner-login-heading">
                    <h1>{shopName} Owner</h1>
                    <p>Welcome back! Please sign in to your account.</p>
                </div>

                <form onSubmit={handleLogin}>
                    <label>Email Address</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Enter your email"
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        required
                    />

                    {message && (
                        <div className="owner-login-error">
                            {message}
                        </div>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In to Dashboard"}
                    </button>
                </form>

                <div className="owner-login-footer">
                    Secure Owner Access
                </div>

            </div>
        </div>
    );
}

export default OwnerLogin;