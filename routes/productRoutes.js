
const express = require("express");
const router = express.Router();

const {
    getAllProducts,
    getProductById,
    addProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const verifyToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public routes
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// Admin-only routes
router.post("/", verifyToken, adminMiddleware, addProduct);
router.put("/:id", verifyToken, adminMiddleware, updateProduct);
router.delete("/:id", verifyToken, adminMiddleware, deleteProduct);

module.exports = router;
