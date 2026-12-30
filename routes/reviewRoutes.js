
const express = require("express");
const router = express.Router();

const {
    getProductReviews,
    addReview
} = require("../controllers/reviewController");

const verifyToken = require("../middleware/authMiddleware");

// Public: Anyone can view product reviews
router.get("/:productId", getProductReviews);

// Protected: Only logged-in users can add reviews
router.post("/:productId", verifyToken, addReview);

module.exports = router;
