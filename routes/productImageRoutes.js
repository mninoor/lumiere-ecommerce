
const express = require("express");
const router = express.Router();

const {
    getProductImages,
    addProductImage,
    deleteProductImage
} = require("../controllers/productImageController");

const verifyToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public: View product images
router.get("/:productId", getProductImages);

// Admin: Add product image
router.post("/:productId", verifyToken, adminMiddleware, addProductImage);

// Admin: Delete product image
router.delete("/:productId/:imageId", verifyToken, adminMiddleware, deleteProductImage);

module.exports = router;
