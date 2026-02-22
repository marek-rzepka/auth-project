
import 'dotenv/config';
import express from 'express';
import db from './db.js';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';

// routes
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(morgan('dev'));

app.get('/health', async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM users");

        return res.json({
            success: true,
            message: "Hello world!"
        })
    } catch (e)
    {
        console.error(e);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.listen(3000, () => {
    console.log('App listen on port 3000')
})