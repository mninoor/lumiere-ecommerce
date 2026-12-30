
const db = require("../config/db");

// GET USER CART
const getCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [cart] = await db.execute(
            `SELECT
                ci.cart_item_id,
                ci.product_id,
                p.product_name,
                p.price,
                p.sale_price,
                p.image_url,
                ci.quantity,
                (COALESCE(p.sale_price, p.price) * ci.quantity) AS subtotal
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.product_id
             WHERE ci.user_id = ?
             ORDER BY ci.cart_item_id DESC`,
            [userId]
        );

        const total = cart.reduce(
            (sum, item) => sum + Number(item.subtotal),
            0
        );

        res.status(200).json({
            success: true,
            total_items: cart.length,
            cart: cart,
            total_amount: total
        });

    } catch (error) {
        console.error("Get cart error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch cart."
        });
    }
};

// ADD PRODUCT TO CART
const addToCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { product_id, quantity } = req.body;

        if (!product_id || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Valid product ID and quantity are required."
            });
        }

        const [products] = await db.execute(
            `SELECT product_id, stock
             FROM products
             WHERE product_id = ? AND is_active = TRUE`,
            [product_id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const [existing] = await db.execute(
            `SELECT cart_item_id, quantity
             FROM cart_items
             WHERE user_id = ? AND product_id = ?`,
            [userId, product_id]
        );

        const newQuantity = existing.length > 0
            ? existing[0].quantity + quantity
            : quantity;

        if (newQuantity > products[0].stock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock."
            });
        }

        if (existing.length > 0) {
            await db.execute(
                `UPDATE cart_items
                 SET quantity = ?
                 WHERE cart_item_id = ?`,
                [newQuantity, existing[0].cart_item_id]
            );
        } else {
            await db.execute(
                `INSERT INTO cart_items
                 (user_id, product_id, quantity)
                 VALUES (?, ?, ?)`,
                [userId, product_id, quantity]
            );
        }

        res.status(200).json({
            success: true,
            message: "Product added to cart successfully."
        });

    } catch (error) {
        console.error("Add to cart error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to add product to cart."
        });
    }
};

// UPDATE CART QUANTITY
const updateCartQuantity = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1."
            });
        }

        const [cartItems] = await db.execute(
            `SELECT ci.cart_item_id, ci.product_id, p.stock
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.product_id
             WHERE ci.cart_item_id = ? AND ci.user_id = ?`,
            [id, userId]
        );

        if (cartItems.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        if (quantity > cartItems[0].stock) {
            return res.status(400).json({
                success: false,
                message: "Quantity exceeds available stock."
            });
        }

        await db.execute(
            `UPDATE cart_items
             SET quantity = ?
             WHERE cart_item_id = ? AND user_id = ?`,
            [quantity, id, userId]
        );

        res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully."
        });

    } catch (error) {
        console.error("Update cart error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update cart quantity."
        });
    }
};

// REMOVE PRODUCT FROM CART
const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        const [result] = await db.execute(
            `DELETE FROM cart_items
             WHERE cart_item_id = ? AND user_id = ?`,
            [id, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Product removed from cart."
        });

    } catch (error) {
        console.error("Remove cart error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to remove product."
        });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateCartQuantity,
    removeFromCart
};
