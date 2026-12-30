
const db = require("../config/db");

// Place customer order
const placeOrder = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const userId = req.user.userId;
        const { address_id, payment_method } = req.body;

        // Validate input
        if (!address_id || !["cod", "online"].includes(payment_method)) {
            return res.status(400).json({
                success: false,
                message: "Address and valid payment method are required."
            });
        }

        await connection.beginTransaction();

        // Check delivery address belongs to customer
        const [addresses] = await connection.query(
            "SELECT address_id FROM addresses WHERE address_id = ? AND user_id = ?",
            [address_id, userId]
        );

        if (addresses.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: "Delivery address not found."
            });
        }

        // Get cart products and lock stock rows
        const [cart] = await connection.query(
            `SELECT
                c.product_id,
                c.quantity,
                p.product_name,
                p.price,
                p.sale_price,
                p.stock,
                p.is_active
             FROM cart_items c
             JOIN products p ON c.product_id = p.product_id
             WHERE c.user_id = ?
             FOR UPDATE`,
            [userId]
        );

        if (cart.length === 0) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: "Your cart is empty."
            });
        }

        let totalAmount = 0;

        for (const item of cart) {
            if (!item.is_active || item.stock < item.quantity) {
                await connection.rollback();
                return res.status(400).json({
                    success: false,
                    message: `${item.product_name} is unavailable or has insufficient stock.`
                });
            }

            const unitPrice = Number(item.sale_price ?? item.price);
            totalAmount += unitPrice * item.quantity;
        }

        // Create order
        const [orderResult] = await connection.query(
            `INSERT INTO orders
            (user_id, address_id, total_amount, order_status)
            VALUES (?, ?, ?, 'pending')`,
            [userId, address_id, totalAmount]
        );

        const orderId = orderResult.insertId;

        // Save order items and reduce stock
        for (const item of cart) {
            const unitPrice = Number(item.sale_price ?? item.price);

            await connection.query(
                `INSERT INTO order_items
                (order_id, product_id, product_name, quantity, unit_price)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.product_name,
                    item.quantity,
                    unitPrice
                ]
            );

            await connection.query(
                "UPDATE products SET stock = stock - ? WHERE product_id = ?",
                [item.quantity, item.product_id]
            );
        }

        // Create payment record
        await connection.query(
            `INSERT INTO payments
            (order_id, payment_method, payment_status)
            VALUES (?, ?, 'pending')`,
            [orderId, payment_method]
        );

        // Clear customer cart
        await connection.query(
            "DELETE FROM cart_items WHERE user_id = ?",
            [userId]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Order placed successfully.",
            order_id: orderId,
            total_amount: totalAmount,
            payment_method,
            payment_status: "pending"
        });

    } catch (error) {
        await connection.rollback();

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        connection.release();
    }
};

module.exports = { placeOrder };
// Get customer's order history
const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [orders] = await db.query(
            `SELECT
                o.order_id,
                o.total_amount,
                o.order_status,
                o.created_at,
                p.payment_method,
                p.payment_status
             FROM orders o
             LEFT JOIN payments p ON o.order_id = p.order_id
             WHERE o.user_id = ?
             ORDER BY o.created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            total: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Get single order details
const getOrderDetails = async (req, res) => {
    try {
        const userId = req.user.userId;
        const orderId = req.params.id;

        const [orders] = await db.query(
            `SELECT *
             FROM orders
             WHERE order_id = ? AND user_id = ?`,
            [orderId, userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const [items] = await db.query(
            `SELECT
                order_item_id,
                product_id,
                product_name,
                quantity,
                unit_price
             FROM order_items
             WHERE order_id = ?`,
            [orderId]
        );

        const [payments] = await db.query(
            `SELECT payment_method, payment_status, transaction_id
             FROM payments
             WHERE order_id = ?`,
            [orderId]
        );

        res.json({
            success: true,
            order: orders[0],
            items,
            payment: payments[0] || null
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Admin gets all orders
const getAllOrders = async (req, res) => {
    try {
        const [orders] = await db.query(
            `SELECT
                o.order_id,
                o.user_id,
                u.full_name,
                o.total_amount,
                o.order_status,
                o.created_at,
                p.payment_method,
                p.payment_status
             FROM orders o
             JOIN users u ON o.user_id = u.user_id
             LEFT JOIN payments p ON o.order_id = p.order_id
             ORDER BY o.created_at DESC`
        );

        res.json({
            success: true,
            total: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Admin updates order status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const orderId = req.params.id;

        const allowedStatuses = [
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const [result] = await db.query(
            "UPDATE orders SET order_status = ? WHERE order_id = ?",
            [status, orderId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.json({
            success: true,
            message: "Order status updated successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {
    placeOrder,
    getMyOrders,
    getOrderDetails,
    getAllOrders,
    updateOrderStatus
};