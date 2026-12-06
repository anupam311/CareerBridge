import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dns from "node:dns";

import User from "../models/User.js";

dotenv.config();

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const createAdmin = async () => {
    try {
        if (
            !process.env.MONGO_URI ||
            !process.env.ADMIN_NAME ||
            !process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD
        ) {
            throw new Error("Missing admin setup environment variables");
        }

        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            if (existingUser.role !== "admin") {
                throw new Error(
                    "This email already belongs to a non-admin account"
                );
            }

            console.log("Admin account already exists.");
            return;
        }

        if (process.env.ADMIN_PASSWORD.length < 12) {
            throw new Error("Admin password must contain at least 12 characters");
        }

        const passwordHash = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await User.create({
            name: process.env.ADMIN_NAME.trim(),
            email,
            passwordHash,
            role: "admin"
        });

        console.log("Admin account created successfully.");

    } catch (error) {
        console.error("Admin Setup Error:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();