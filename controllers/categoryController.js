const db = require("../config/db");

// Get all categories
const getAllCategories = async (req, res) => {
    try {
        const [categories] = await db.execute(
            `SELECT * FROM categories
             ORDER BY category_id ASC`
        );

        res.status(200).json({
            success: true,
            total: categories.length,
            categories: categories
        });

    } catch (error) {
        console.error("Get categories error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch categories."
        });
    }
};

// Get category by ID
const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        const [categories] = await db.execute(
            "SELECT * FROM categories WHERE category_id = ?",
            [id]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.status(200).json({
            success: true,
            category: categories[0]
        });

    } catch (error) {
        console.error("Get category error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch category."
        });
    }
};

module.exports = {
    getAllCategories,
    getCategoryById
};