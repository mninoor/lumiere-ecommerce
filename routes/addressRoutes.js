const express = require("express");
const router = express.Router();

const {
    getAddresses,
    addAddress
} = require("../controllers/addressController");

const verifyToken = require("../middleware/authMiddleware");

router.get("/", verifyToken, getAddresses);

router.post("/", verifyToken, addAddress);

module.exports = router;