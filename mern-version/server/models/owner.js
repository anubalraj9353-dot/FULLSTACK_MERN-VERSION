
const mongoose = require("mongoose");

const ownerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    shop: {
        type: String,
        enum: ["electronics", "grocery", "clothing"],
        required: true
    }

}, { timestamps: true });

module.exports = mongoose.model(
    "Owner",
    ownerSchema,
    "mern_owners"
);
