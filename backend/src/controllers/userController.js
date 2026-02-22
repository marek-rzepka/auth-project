import db from '../db.js';

export const getProfile = async (req, res) => {
    try {
        console.log(req.user);
        const { id } = req.user;
        const result = await db.query('SELECT * FROM users WHERE user_id=$1', [id]);
        console.log(id);
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No user found'
            })
        }

        const user = result.rows[0];

        res.json({
            success: true,
            user
        })
    } catch (error) 
    {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}