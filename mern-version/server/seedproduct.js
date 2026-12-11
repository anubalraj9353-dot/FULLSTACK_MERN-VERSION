
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./db");
const Product = require("./models/Product");

const products = [
    // ELECTRONICS - 10 products
    { name: "Smartphone", description: "Latest smartphone with excellent camera and performance.", price: 14999, shop: "electronics", image: "https://images.unsplash.com/photo-1511707267537-b85faf000c6e?w=600", stock: 20 },
    { name: "Laptop", description: "Powerful laptop for work and study.", price: 45999, shop: "electronics", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600", stock: 10 },
    { name: "Wireless Headphones", description: "Comfortable wireless headphones with clear sound.", price: 1999, shop: "electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", stock: 25 },
    { name: "Smart Watch", description: "Smartwatch with fitness and health tracking features.", price: 2499, shop: "electronics", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600", stock: 15 },
    { name: "Bluetooth Speaker", description: "Portable speaker with powerful sound.", price: 1499, shop: "electronics", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600", stock: 18 },
    { name: "Keyboard", description: "Comfortable keyboard for everyday computer use.", price: 899, shop: "electronics", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600", stock: 30 },
    { name: "Wireless Mouse", description: "Easy-to-use wireless computer mouse.", price: 499, shop: "electronics", image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=600", stock: 30 },
    { name: "Tablet", description: "Lightweight tablet for entertainment and productivity.", price: 12999, shop: "electronics", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600", stock: 12 },
    { name: "Power Bank", description: "Portable charging solution for your devices.", price: 999, shop: "electronics", image: "https://images.unsplash.com/photo-1609592806596-b43badaf7e2e?w=600", stock: 22 },
    { name: "Digital Camera", description: "Digital camera for capturing memorable moments.", price: 18999, shop: "electronics", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600", stock: 8 },

    // GROCERY - 10 products
    { name: "Basmati Rice", description: "Premium quality long-grain basmati rice.", price: 180, shop: "grocery", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600", stock: 50 },
    { name: "Wheat Flour", description: "Fresh whole wheat flour for everyday cooking.", price: 60, shop: "grocery", image: "https://images.unsplash.com/photo-1627485937980-221c88ac04f9?w=600", stock: 40 },
    { name: "Fresh Milk", description: "Fresh dairy milk for your daily needs.", price: 60, shop: "grocery", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600", stock: 30 },
    { name: "Bread", description: "Soft and fresh bread for breakfast.", price: 45, shop: "grocery", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600", stock: 25 },
    { name: "Farm Fresh Eggs", description: "Fresh eggs suitable for everyday meals.", price: 90, shop: "grocery", image: "https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?w=600", stock: 35 },
    { name: "Fresh Apples", description: "Crisp and juicy apples.", price: 160, shop: "grocery", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600", stock: 25 },
    { name: "Bananas", description: "Fresh ripe bananas.", price: 50, shop: "grocery", image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600", stock: 30 },
    { name: "Fresh Tomatoes", description: "Fresh red tomatoes for cooking.", price: 40, shop: "grocery", image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600", stock: 35 },
    { name: "Potatoes", description: "Quality potatoes for everyday meals.", price: 35, shop: "grocery", image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600", stock: 40 },
    { name: "Cooking Oil", description: "Cooking oil for daily food preparation.", price: 150, shop: "grocery", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600", stock: 20 },

    // CLOTHING - 10 products
    { name: "Cotton T-Shirt", description: "Comfortable everyday cotton T-shirt.", price: 499, shop: "clothing", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600", stock: 30 },
    { name: "Denim Jeans", description: "Stylish and comfortable denim jeans.", price: 1199, shop: "clothing", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600", stock: 20 },
    { name: "Women's Dress", description: "Elegant dress for casual outings.", price: 1499, shop: "clothing", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600", stock: 15 },
    { name: "Formal Shirt", description: "Smart formal shirt for office and occasions.", price: 899, shop: "clothing", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600", stock: 20 },
    { name: "Traditional Kurta", description: "Traditional-style kurta for festive occasions.", price: 999, shop: "clothing", image: "https://images.unsplash.com/photo-1583391733956-6c78276477e1?w=600", stock: 15 },
    { name: "Casual Jacket", description: "Stylish jacket for everyday wear.", price: 1799, shop: "clothing", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600", stock: 12 },
    { name: "Women's Skirt", description: "Comfortable and fashionable skirt.", price: 799, shop: "clothing", image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600", stock: 15 },
    { name: "Sports Shoes", description: "Comfortable shoes for walking and sports.", price: 1599, shop: "clothing", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", stock: 18 },
    { name: "Casual Sandals", description: "Lightweight sandals for everyday use.", price: 699, shop: "clothing", image: "https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600", stock: 20 },
    { name: "Handbag", description: "Fashionable handbag for everyday use.", price: 1299, shop: "clothing", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600", stock: 10 }
];

async function seedProducts() {
    try {
        await connectDB();

        for (const product of products) {
            await Product.updateOne(
                { name: product.name, shop: product.shop },
                { $set: product },
                { upsert: true }
            );
        }

        console.log("Successfully added all 30 products!");
    } catch (error) {
        console.error("Product seeding failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedProducts();
