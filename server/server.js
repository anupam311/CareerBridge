import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import dns from 'node:dns';

import connectDB from './config/db.js';
import errorMiddleware from './middleware/errorMiddleware.js';

dotenv.config();
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: "CareerBridge API is running"
    });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: "CareerBridge backend is healthy",
        database: "Connected"
    });
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();