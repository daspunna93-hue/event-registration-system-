
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// USER REGISTRATION
router.post(
    "/register",
    [
        body("name").trim().isLength({ min: 2, max: 50 }),
        body("email").isEmail().normalizeEmail(),
        body("password").isLength({ min: 8, max: 72 })
    ],
    async (req, res) => {

        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            const { name, email, password } = req.body;

            const existingUser = await User.findOne({ email });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }

            const hashedPassword = await bcrypt.hash(
                password,
                12
            );

            const user = await User.create({
                name,
                email,
                password: hashedPassword,
                role: "user"
            });

            res.status(201).json({
                message: "Registration successful",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Registration failed"
            });
        }
    }
);

// USER LOGIN
router.post(
    "/login",
    [
        body("email").isEmail().normalizeEmail(),
        body("password").isString().notEmpty()
    ],
    async (req, res) => {

        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            const { email, password } = req.body;

            const user = await User.findOne({ email })
                .select("+password");

            if (!user) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                {
                    id: user._id,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: "1h" }
            );

            res.cookie("token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 60 * 60 * 1000
            });

            res.json({
                message: "Login successful",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Login failed"
            });
        }
    }
);

// LOGOUT
router.post("/logout", authMiddleware, (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    });

    res.json({
        message: "Logout successful"
    });
});

// CURRENT USER
router.get("/me", authMiddleware, async (req, res) => {

    const user = await User.findById(req.user.id)
        .select("name email role");

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.json(user);
});

module.exports = router;
