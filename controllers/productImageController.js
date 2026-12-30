const db = require("../config/db");

// Get all images of a product
const getProductImages = async (req, res) => {
    try {
        const productId = req.params.productId;

        const [images] = await db.query(
            `SELECT image_id, product_id, image_url, is_primary
             FROM product_images
             WHERE product_id = ?
             ORDER BY is_primary DESC, image_id DESC`,
            [productId]
        );

        res.json({
            success: true,
            total: images.length,
            images
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Add product image
const addProductImage = async (req, res) => {
    try {
        const productId = req.params.productId;
        const { image_url, is_primary } = req.body;

        if (!image_url || !image_url.trim()) {
            return res.status(400).json({
                success: false,
                message: "Image URL is required."
            });
        }

        const [products] = await db.query(
            "SELECT product_id, image_url FROM products WHERE product_id = ?",
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        // First image automatically becomes primary
        const makePrimary = Boolean(is_primary) || !products[0].image_url;

        if (makePrimary) {
            await db.query(
                "UPDATE product_images SET is_primary = 0 WHERE product_id = ?",
                [productId]
            );
        }

        const [result] = await db.query(
            `INSERT INTO product_images (product_id, image_url, is_primary)
             VALUES (?, ?, ?)`,
            [productId, image_url.trim(), makePrimary ? 1 : 0]
        );

        // Keep the main product image synchronized
        if (makePrimary) {
            await db.query(
                "UPDATE products SET image_url = ? WHERE product_id = ?",
                [image_url.trim(), productId]
            );
        }

        res.status(201).json({
            success: true,
            message: "Product image added successfully.",
            image_id: result.insertId,
            is_primary: makePrimary
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Delete product image
const deleteProductImage = async (req, res) => {
    try {
        const imageId = req.params.imageId;

        // Get image details before deleting
        const [images] = await db.query(
            `SELECT image_id, product_id, image_url, is_primary
             FROM product_images
             WHERE image_id = ?`,
            [imageId]
        );

        if (images.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Image not found."
            });
        }

        const deletedImage = images[0];
        const productId = deletedImage.product_id;

        const [products] = await db.query(
            "SELECT image_url FROM products WHERE product_id = ?",
            [productId]
        );

        const wasPrimary =
            Boolean(deletedImage.is_primary) ||
            (products.length > 0 &&
                products[0].image_url === deletedImage.image_url);

        await db.query(
            "DELETE FROM product_images WHERE image_id = ?",
            [imageId]
        );

        // If primary image was deleted, choose another image
        if (wasPrimary) {
            const [nextImages] = await db.query(
                `SELECT image_id, image_url
                 FROM product_images
                 WHERE product_id = ?
                 ORDER BY image_id DESC
                 LIMIT 1`,
                [productId]
            );

            if (nextImages.length > 0) {
                const nextImage = nextImages[0];

                await db.query(
                    "UPDATE product_images SET is_primary = 0 WHERE product_id = ?",
                    [productId]
                );

                await db.query(
                    "UPDATE product_images SET is_primary = 1 WHERE image_id = ?",
                    [nextImage.image_id]
                );

                await db.query(
                    "UPDATE products SET image_url = ? WHERE product_id = ?",
                    [nextImage.image_url, productId]
                );

            } else {
                await db.query(
                    "UPDATE products SET image_url = NULL WHERE product_id = ?",
                    [productId]
                );
            }
        }

        res.json({
            success: true,
            message: "Product image deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getProductImages,
    addProductImage,
    deleteProductImage
};