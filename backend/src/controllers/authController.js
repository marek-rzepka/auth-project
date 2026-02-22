import bcrypt from 'bcrypt';
import db from '../db.js'
import jwt from 'jsonwebtoken';

export const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Username, email, password are required"
            })
        }

        const result = await db.query("SELECT * FROM users WHERE user_name = $1 OR email = $2", [username, email]);

        if (result.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "The username or email is already taken."
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await db.query("INSERT INTO users (user_name, password_hash, email) VALUES ($1, $2, $3) RETURNING *", [username, hashedPassword, email]);
        const user = newUser.rows[0]
        const token = jwt.sign({
            id: user.user_id,
            email: user.email,
        }, process.env.JWT_SECRET_KEY, {expiresIn: '24h'});

        return res.status(201).json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
            }
        })
    } catch (error) {
        console.error(error);
        
        return res.status(500).json({
            success: false,
            message: "Failed to create user"
        })
    }
}

export const login = async (req, res) => {
    try {
    const { password, email } = req.body;

    if (!password || !email) {
        return res.status(400).json({
            success: false,
            message: "Missing email or password"
        })
    }

    const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    
    if (result.rows.length === 0)
    {
        return res.status(404).json({
            success: false,
            message: "Invalid email or password"
        })
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        })
    }

    const token = jwt.sign(
        {
            id: user.id,
            email: user.email
        },
        process.env.JWT_SECRET_KEY, { expiresIn: '24h'
        }
    );

    return res.json({
        success: true,
        token,
        user: {
            id: user.id,
            email: user.email,
        }
    })
    } catch(error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}