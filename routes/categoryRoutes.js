const express = require("express");
const router = express.Router();

const {
    getAllCategories,
    getCategoryById
} = require("../controllers/categoryController");

// GET - All categories
router.get("/", getAllCategories);

// GET - Category by ID
router.get("/:id", getCategoryById);

module.exports = router;