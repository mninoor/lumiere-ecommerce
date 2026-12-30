
const db = require("../config/db");

// Get all reviews of a product
const getProductReviews = async (req, res) => {
    try {
        const productId = req.params.productId;

        const [reviews] = await db.query(
            `SELECT r.review_id, r.rating, r.comment, r.created_at,
                    u.full_name
             FROM reviews r
             JOIN users u ON r.user_id = u.user_id
             WHERE r.product_id = ?
             ORDER BY r.created_at DESC`,
            [productId]
        );

        res.json({
            success: true,
            total: reviews.length,
            reviews
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add a review
const addReview = async (req, res) => {
    try {
        const userId = req.user.userId;
        const productId = req.params.productId;
        const { rating, comment } = req.body;

        if (!rating || rating < 1 || rating > 5 || !Number.isInteger(Number(rating))) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5."
            });
        }

        const [products] = await db.query(
            "SELECT product_id FROM products WHERE product_id = ?",
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const [result] = await db.query(
            `INSERT INTO reviews (user_id, product_id, rating, comment)
             VALUES (?, ?, ?, ?)`,
            [userId, productId, Number(rating), comment || null]
        );

        res.status(201).json({
            success: true,
            message: "Review added successfully.",
            review_id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getProductReviews,
    addReview
};
