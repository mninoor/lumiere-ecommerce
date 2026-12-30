const db = require("../config/db");

// Get customer addresses
const getAddresses = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [addresses] = await db.query(
            "SELECT * FROM addresses WHERE user_id = ? ORDER BY address_id DESC",
            [userId]
        );

        res.json({
            success: true,
            total: addresses.length,
            addresses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add new address
const addAddress = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { full_address, city, postal_code, phone } = req.body;

        if (!full_address || !city) {
            return res.status(400).json({
                success: false,
                message: "Full address and city are required."
            });
        }

        const [result] = await db.query(
            `INSERT INTO addresses
            (user_id, full_address, city, postal_code, phone)
            VALUES (?, ?, ?, ?, ?)`,
            [userId, full_address, city, postal_code || null, phone || null]
        );

        res.status(201).json({
            success: true,
            message: "Address added successfully.",
            address_id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAddresses,
    addAddress
};