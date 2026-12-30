
const express = require("express");
const router = express.Router();

const {
    getCart,
    addToCart,
    updateCartQuantity,
    removeFromCart
} = require("../controllers/cartController");

const verifyToken = require("../middleware/authMiddleware");

// Get customer cart
router.get("/", verifyToken, getCart);

// Add product to cart
router.post("/", verifyToken, addToCart);

// Update cart quantity
router.put("/:id", verifyToken, updateCartQuantity);

// Remove product from cart
router.delete("/:id", verifyToken, removeFromCart);

module.exports = router;
