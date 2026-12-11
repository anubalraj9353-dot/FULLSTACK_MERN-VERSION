
const express = require("express");
const mongoose = require("mongoose");

const Product = require("../models/Product");
const Order = require("../models/Order");
const ownerAuth = require("../middleware/ownerAuth");

const router = express.Router();

router.use(ownerAuth);

// GET: Products belonging to this owner's shop
router.get("/products", async (req, res) => {
    try {
        const products = await Product.find({ shop: req.owner.shop });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: "Could not load products." });
    }
});

// POST: Add a product
router.post("/products", async (req, res) => {
    try {
        const { name, description, price, image, stock } = req.body;

        if (!name || !description || !Number.isFinite(Number(price)) ||
            Number(price) < 0 || !Number.isInteger(Number(stock ?? 0)) ||
            Number(stock ?? 0) < 0) {
            return res.status(400).json({ message: "Please enter valid product details." });
        }

        const product = await Product.create({
            name,
            description,
            price: Number(price),
            image: image || "",
            stock: Number(stock ?? 0),
            shop: req.owner.shop
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: "Could not add product." });
    }
});

// PUT: Edit a product
router.put("/products/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID." });
        }

        const { name, description, price, image, stock } = req.body;

        if (!name || !description || !Number.isFinite(Number(price)) ||
            Number(price) < 0 || !Number.isInteger(Number(stock ?? 0)) ||
            Number(stock ?? 0) < 0) {
            return res.status(400).json({ message: "Please enter valid product details." });
        }

        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, shop: req.owner.shop },
            {
                name,
                description,
                price: Number(price),
                image: image || "",
                stock: Number(stock ?? 0)
            },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ message: "Product not found." });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: "Could not update product." });
    }
});

// DELETE: Remove a product
router.delete("/products/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID." });
        }

        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            shop: req.owner.shop
        });

        if (!product) {
            return res.status(404).json({ message: "Product not found." });
        }

        res.json({ message: "Product deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: "Could not delete product." });
    }
});

// GET: Orders containing products from this owner's shop
router.get("/orders", async (req, res) => {
    try {
        const orders = await Order.find({
            "items.shop": req.owner.shop
        })
            .populate("customer", "name email")
            .sort({ createdAt: -1 });

        const shopOrders = orders.map(order => ({
            _id: order._id,
            customer: order.customer,
            createdAt: order.createdAt,
            items: order.items.filter(item => item.shop === req.owner.shop)
        }));

        res.json(shopOrders);
    } catch (error) {
        res.status(500).json({ message: "Could not load orders." });
    }
});

// PATCH: Update an order item's status
router.patch("/orders/:orderId/items/:itemId/status", async (req, res) => {
    try {
        const { status } = req.body;
        const allowedStatuses = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid order status." });
        }

        const order = await Order.findOne({
            _id: req.params.orderId,
            "items._id": req.params.itemId,
            "items.shop": req.owner.shop
        });

        if (!order) {
            return res.status(404).json({ message: "Order item not found." });
        }

        const item = order.items.id(req.params.itemId);

        if (!item || item.shop !== req.owner.shop) {
            return res.status(404).json({ message: "Order item not found." });
        }

        item.status = status;
        await order.save();

        res.json({ message: "Order status updated.", status });
    } catch (error) {
        res.status(500).json({ message: "Could not update order status." });
    }
});

// GET: Dashboard statistics
router.get("/stats", async (req, res) => {
    try {
        const shop = req.owner.shop;

        const totalProducts = await Product.countDocuments({ shop });

        const orders = await Order.find({ "items.shop": shop });

        let totalSales = 0;
        let totalOrders = 0;

        for (const order of orders) {
            const shopItems = order.items.filter(
                item => item.shop === shop && item.status !== "Cancelled"
            );

            if (shopItems.length > 0) {
                totalOrders++;
                for (const item of shopItems) {
                    totalSales += item.price * item.quantity;
                }
            }
        }

        res.json({ totalProducts, totalOrders, totalSales });
    } catch (error) {
        res.status(500).json({ message: "Could not load dashboard statistics." });
    }
});

module.exports = router;

