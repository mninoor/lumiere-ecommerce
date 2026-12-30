
const express = require("express");
const router = express.Router();

const { getDashboardStats } = require("../controllers/adminController");
const verifyToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/stats", verifyToken, adminMiddleware, getDashboardStats);

module.exports = router;
