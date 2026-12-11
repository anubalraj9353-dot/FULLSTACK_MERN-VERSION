
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Owner = require("../models/Owner");

const router = express.Router();

// Owner login
router.post("/login", async (req, res) => {
    try {
        const { email, password, shop } = req.body;

        if (!email || !password || !shop) {
            return res.status(400).json({
                message: "Please enter all login details."
            });
        }

        const validShops = [
            "electronics",
            "grocery",
            "clothing"
        ];

        if (!validShops.includes(shop)) {
            return res.status(400).json({
                message: "Invalid shop."
            });
        }

        const owner = await Owner.findOne({
            email: email.toLowerCase().trim(),
            shop
        });

        if (!owner) {
            return res.status(401).json({
                message: "Invalid owner login details."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            owner.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid owner login details."
            });
        }

        const token = jwt.sign(
            {
                id: owner._id,
                role: "owner",
                shop: owner.shop
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Owner login successful!",
            token,
            owner: {
                id: owner._id,
                name: owner.name,
                email: owner.email,
                shop: owner.shop
            }
        });

    } catch (error) {
        console.error("Owner login error:", error.message);

        res.status(500).json({
            message: "Server error during owner login."
        });
    }
});

module.exports = router;
