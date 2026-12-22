import express from "express";

import dashboardController from "../controllers/dashboardController.js";

import authenticateToken from "../middlewares/authMiddleware.js";
import authorizeAdmin from "../middlewares/authorizeAdmin.js";

const router = express.Router();

router.use(authenticateToken, authorizeAdmin);
router.get("/admin", dashboardController.getAdminDashboard);

export default router;
