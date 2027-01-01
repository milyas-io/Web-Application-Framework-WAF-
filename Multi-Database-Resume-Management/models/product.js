// ==========================================
// IMPORT MONGOOSE
// ==========================================

const mongoose = require('mongoose');


// ==========================================
// PRODUCT SCHEMA
// ==========================================

const productSchema = new mongoose.Schema({

    productName: {
        type: String,
        required: true,
        trim: true
    },

    firmName: {
        type: String,
        required: true,
        trim: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    quantity: {
        type: Number,
        required: true,
        min: 0
    },

    expiryDate: {
        type: Date,
        required: true
    }

}, {
    timestamps: true
});


// ==========================================
// PRODUCT INDEXES
// ==========================================

productSchema.index({ expiryDate: 1 });
productSchema.index({ firmName: 1 });


// ==========================================
// EXPORT PRODUCT SCHEMA
// ==========================================

module.exports = productSchema;