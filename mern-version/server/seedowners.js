
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Owner = require("./models/Owner");

const owners = [
    {
        name: "Electronics Owner",
        email: "electronics@biz.com",
        password: "Electronics@123",
        shop: "electronics"
    },
    {
        name: "Grocery Owner",
        email: "grocery@biz.com",
        password: "Grocery@123",
        shop: "grocery"
    },
    {
        name: "Clothing Owner",
        email: "clothing@biz.com",
        password: "Clothing@123",
        shop: "clothing"
    }
];

async function seedOwners() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        for (const ownerData of owners) {
            const hashedPassword = await bcrypt.hash(
                ownerData.password,
                10
            );

            await Owner.findOneAndUpdate(
                {
                    email: ownerData.email,
                    shop: ownerData.shop
                },
                {
                    ...ownerData,
                    password: hashedPassword
                },
                {
                    upsert: true,
                    new: true
                }
            );

            console.log(`${ownerData.name} account created/updated.`);
        }

        console.log("All three owner accounts are ready!");

    } catch (error) {
        console.error("Owner seeding failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedOwners();
