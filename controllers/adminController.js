
const db = require("../config/db");

const getDashboardStats = async (req, res) => {
    try {
        const [users] = await db.query(
            "SELECT COUNT(*) AS total_users FROM users WHERE role = 'customer'"
        );

        const [products] = await db.query(
            "SELECT COUNT(*) AS total_products FROM products"
        );

        const [orders] = await db.query(
            "SELECT COUNT(*) AS total_orders FROM orders"
        );

        const [sales] = await db.query(
            `SELECT COALESCE(SUM(total_amount), 0) AS total_sales
             FROM orders
             WHERE order_status != 'cancelled'`
        );

        res.json({
            success: true,
            dashboard: {
                total_users: users[0].total_users,
                total_products: products[0].total_products,
                total_orders: orders[0].total_orders,
                total_sales: sales[0].total_sales
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getDashboardStats };
