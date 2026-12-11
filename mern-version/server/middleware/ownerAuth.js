
const jwt = require("jsonwebtoken");

function ownerAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Owner login required."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (
            decoded.role !== "owner" ||
            !["electronics", "grocery", "clothing"].includes(decoded.shop)
        ) {
            return res.status(403).json({
                message: "Owner access denied."
            });
        }

        req.owner = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired owner login. Please login again."
        });
    }
}

module.exports = ownerAuth;
