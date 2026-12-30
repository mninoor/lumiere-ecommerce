const db = require("../config/db");

// Get user wishlist
const getWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [items] = await db.query(
            `SELECT
                w.wishlist_id,
                p.product_id,
                p.product_name,
                p.price,
                p.sale_price,
                p.image_url,
                b.brand_name
             FROM wishlist w
             JOIN products p ON w.product_id = p.product_id
             LEFT JOIN brands b ON p.brand_id = b.brand_id
             WHERE w.user_id = ?`,
            [userId]
        );

        res.json({
            success: true,
            total: items.length,
            wishlist: items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Add product to wishlist
const addToWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { product_id } = req.body;

        if (!product_id) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required."
            });
        }

        const [products] = await db.query(
            "SELECT product_id FROM products WHERE product_id = ? AND is_active = TRUE",
            [product_id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const [existing] = await db.query(
            "SELECT wishlist_id FROM wishlist WHERE user_id = ? AND product_id = ?",
            [userId, product_id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Product is already in wishlist."
            });
        }

        await db.query(
            "INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)",
            [userId, product_id]
        );

        res.status(201).json({
            success: true,
            message: "Product added to wishlist."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {
    getWishlist,
    addToWishlist
};
// Remove product from wishlist
const removeFromWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;
        const wishlistId = req.params.id;

        const [result] = await db.query(
            "DELETE FROM wishlist WHERE wishlist_id = ? AND user_id = ?",
            [wishlistId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Wishlist item not found."
            });
        }

        res.json({
            success: true,
            message: "Product removed from wishlist."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {
    getWishlist,
    addToWishlist,
    removeFromWishlist
};