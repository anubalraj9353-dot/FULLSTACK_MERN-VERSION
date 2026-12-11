
const express = require("express");
const jwt = require("jsonwebtoken");
const Order = require("../models/Order");

const router = express.Router();

// Get logged-in customer's orders
router.get("/my-orders", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first."
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "customer") {
            return res.status(403).json({
                message: "Only customers can view these orders."
            });
        }

        const orders = await Order.find({
            customer: decoded.id
        }).sort({ createdAt: -1 });

        res.status(200).json(orders);

    } catch (error) {
        console.error("Fetch orders error:", error.message);

        res.status(401).json({
            message: "Please login again."
        });
    }
});


// Place a new order
router.post("/", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first."
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "customer") {
            return res.status(403).json({
                message: "Only customers can place orders."
            });
        }

        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty."
            });
        }

        const validShops = ["electronics", "grocery", "clothing"];

        const orderItems = items.map((item) => {
            const price = Number(item.price);
            const quantity = Number(item.quantity);

            if (
                !item._id ||
                !item.name ||
                !validShops.includes(item.shop) ||
                !Number.isFinite(price) ||
                price < 0 ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                throw new Error("Invalid product information.");
            }

            return {
                product: item._id,
                name: item.name,
                price,
                quantity,
                shop: item.shop
            };
        });

        const totalAmount = orderItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const order = new Order({
            customer: decoded.id,
            items: orderItems,
            totalAmount
        });

        await order.save();

        res.status(201).json({
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        console.error("Order error:", error.message);

        res.status(400).json({
            message: error.name === "JsonWebTokenError" ||
                error.name === "TokenExpiredError"
                ? "Please login again."
                : error.message || "Unable to place order."
        });
    }
});

module.exports = router;
