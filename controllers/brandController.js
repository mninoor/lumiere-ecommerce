
const db = require("../config/db");

// Get all brands
const getAllBrands = async (req, res) => {
    try {
        const [brands] = await db.execute(
            `SELECT * FROM brands
             ORDER BY brand_id ASC`
        );

        res.status(200).json({
            success: true,
            total: brands.length,
            brands: brands
        });

    } catch (error) {
        console.error("Get brands error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch brands."
        });
    }
};

// Get brand by ID
const getBrandById = async (req, res) => {
    try {
        const { id } = req.params;

        const [brands] = await db.execute(
            "SELECT * FROM brands WHERE brand_id = ?",
            [id]
        );

        if (brands.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Brand not found."
            });
        }

        res.status(200).json({
            success: true,
            brand: brands[0]
        });

    } catch (error) {
        console.error("Get brand error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch brand."
        });
    }
};

module.exports = {
    getAllBrands,
    getBrandById
};
