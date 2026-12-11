const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

// Get products for a particular shop
router.get("/:shop", async (req, res) => {
    try {
        const products = await Product.find({
            shop: req.params.shop
        });

        res.json(products);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch products."
        });
    }
});

module.exports = router;