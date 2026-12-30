
const db = require("../config/db");

// Get all active products
const getAllProducts = async (req, res) => {
    try {
        const [products] = await db.execute(`
            SELECT
                p.product_id,
                p.product_name,
                p.description,
                p.price,
                p.sale_price,
                p.stock,
                p.image_url,
                p.category_id,
                p.brand_id,
                b.brand_name,
                c.category_name
            FROM products p
            JOIN brands b ON p.brand_id = b.brand_id
            JOIN categories c ON p.category_id = c.category_id
            WHERE p.is_active = TRUE
            ORDER BY p.product_id DESC
        `);

        res.status(200).json({
            success: true,
            total: products.length,
            products
        });
    } catch (error) {
        console.error("Get products error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch products."
        });
    }
};

// Get single product
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const [products] = await db.execute(`
            SELECT
                p.product_id,
                p.product_name,
                p.description,
                p.price,
                p.sale_price,
                p.stock,
                p.image_url,
                p.category_id,
                p.brand_id,
                b.brand_name,
                c.category_name
            FROM products p
            JOIN brands b ON p.brand_id = b.brand_id
            JOIN categories c ON p.category_id = c.category_id
            WHERE p.product_id = ? AND p.is_active = TRUE
        `, [id]);

        if (!products.length) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.status(200).json({
            success: true,
            product: products[0]
        });
    } catch (error) {
        console.error("Get product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch product."
        });
    }
};

// Add product
const addProduct = async (req, res) => {
    try {
        const {
            product_name,
            description,
            price,
            sale_price,
            stock,
            category_id,
            brand_id,
            image_url
        } = req.body;

        if (
            !product_name?.trim() ||
            price === "" ||
            price == null ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0 ||
            !category_id ||
            !brand_id
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid required product details."
            });
        }

        const [result] = await db.execute(`
            INSERT INTO products (
                product_name, description, price, sale_price,
                stock, category_id, brand_id, image_url, is_active
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)
        `, [
            product_name.trim(),
            description || null,
            Number(price),
            sale_price === "" || sale_price == null ? null : Number(sale_price),
            Number(stock ?? 0),
            Number(category_id),
            Number(brand_id),
            image_url || null
        ]);

        res.status(201).json({
            success: true,
            message: "Product added successfully.",
            product_id: result.insertId
        });
    } catch (error) {
        console.error("Add product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add product."
        });
    }
};

// Update product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            product_name,
            description,
            price,
            sale_price,
            stock,
            category_id,
            brand_id,
            image_url
        } = req.body;

        if (
            !product_name?.trim() ||
            price === "" ||
            price == null ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0 ||
            !category_id ||
            !brand_id
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid required product details."
            });
        }

        const [existing] = await db.execute(
            "SELECT product_id FROM products WHERE product_id = ? AND is_active = TRUE",
            [id]
        );

        if (!existing.length) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        await db.execute(`
            UPDATE products
            SET
                product_name = ?,
                description = ?,
                price = ?,
                sale_price = ?,
                stock = ?,
                category_id = ?,
                brand_id = ?,
                image_url = ?
            WHERE product_id = ?
        `, [
            product_name.trim(),
            description || null,
            Number(price),
            sale_price === "" || sale_price == null ? null : Number(sale_price),
            Number(stock ?? 0),
            Number(category_id),
            Number(brand_id),
            image_url || null,
            id
        ]);

        res.status(200).json({
            success: true,
            message: "Product updated successfully."
        });
    } catch (error) {
        console.error("Update product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update product."
        });
    }
};

// Delete product (soft delete)
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute(
            "UPDATE products SET is_active = FALSE WHERE product_id = ? AND is_active = TRUE",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found or already deleted."
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully."
        });
    } catch (error) {
        console.error("Delete product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete product."
        });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    addProduct,
    updateProduct,
    deleteProduct
};
