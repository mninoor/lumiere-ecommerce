
const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    try {
        // Get token from request header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token is required."
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
         console.log("JWT ERROR:", error.message);
       return res.status(401).json({
        success: false,
        message: "Invalid or expired token."
        });
    }
};

module.exports = verifyToken;
