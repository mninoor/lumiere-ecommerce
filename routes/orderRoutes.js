const express = require("express");
const router = express.Router();

const {
    placeOrder,
    getMyOrders,
    getOrderDetails,
    getAllOrders,
    updateOrderStatus
} = require("../controllers/orderController");

const verifyToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Customer routes
router.post("/checkout", verifyToken, placeOrder);
router.get("/my-orders", verifyToken, getMyOrders);

// Admin routes
router.get("/admin/all", verifyToken, adminMiddleware, getAllOrders);
router.put("/admin/:id/status", verifyToken, adminMiddleware, updateOrderStatus);

// Single order details
router.get("/:id", verifyToken, getOrderDetails);

module.exports = router;