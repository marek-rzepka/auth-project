import jwt from 'jsonwebtoken';

export const authMiddleware = async (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({
            success: false,
            message: "Authorization failed"
        })
    }

    const tokenValue = token.split(' ')[1];

    try {
        const decoded = await jwt.verify(tokenValue, process.env.JWT_SECRET_KEY);
        req.user = decoded;
        console.log(decoded);
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        })
    }
};