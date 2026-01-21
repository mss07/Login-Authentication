import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

import jwt from 'jsonwebtoken';

const app = express();
const port = process.env.PORT || 5000;
const SECRET_KEY = process.env.JWT_SECRET || "your_secret_key_here"; // purely for demo

app.use(cors());
app.use(express.json());

app.post('/users', (req: Request, res: Response) => {
    // console.log("REQUEST from frontend to backend=", req.body)
    const { email, password } = req.body;
    console.log("email", email)
    console.log("password", password)

    if (email == "meharpreet.sachdeva@iotfy.co" && password == "mehar1234") {
        // Generate Token
        // NOTE: In a real app, use user ID, not just email
        const token = jwt.sign({ email: email }, SECRET_KEY, { expiresIn: '1h' });

        res.status(200).json({
            message: "Login Successful",
            token: token,
            token_type: "Bearer"
        });
    } else {
        res.status(401).send("Login Failed");
    }
});

// --- Middleware to Verify Token ---
import { type NextFunction } from 'express';

// Custom type so TS knows 'req.user' exists
interface AuthRequest extends Request {
    user?: any;
}

const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Get "TOKEN" from "Bearer TOKEN"

    if (token == null) {
        res.sendStatus(401); // No token? Unauthorized!
        return;
    }

    jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
        if (err) {
            res.sendStatus(403); // Invalid token? Forbidden!
            return;
        }
        req.user = user;
        next(); // Pass control to the next handler
    });
};

// --- Protected Route ---
app.get('/me', authenticateToken, (req: AuthRequest, res: Response) => {
    res.json({
        message: "This is protected data!",
        user: req.user
    });
});

app.listen(port, () => {
    console.log(`[server]: Server is running at http://localhost:${port}`);
});
