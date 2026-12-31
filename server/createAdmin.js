
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";

dotenv.config();

const resetAdmin = async () => {
    try {
        await connectDB();

        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;

        // Check admin details
        if (!name || !email || !password) {
            throw new Error("Admin details missing in .env file");
        }

        if (password.length < 6) {
            throw new Error("Admin password must be at least 6 characters");
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin or update existing admin
        await User.findOneAndUpdate(
            { email: email },
            {
                name: name,
                email: email,
                password: hashedPassword,
                role: "admin"
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        console.log("Admin account created/reset successfully!");

        process.exit(0);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exit(1);
    }
};

resetAdmin();
