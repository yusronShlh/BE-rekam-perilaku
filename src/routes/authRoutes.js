import express from "express";
import authController from "../controllers/authController.js";
import authenticateToken from "../middlewares/authMiddleware.js";

const router = express.Router();

// Login
router.post("/login", authController.login);

// Get authenticated user
router.get("/me", authenticateToken, authController.me);

export default router;