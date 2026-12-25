import express from "express";

import teacherDashboardController from "../../controllers/teachers/teacherDashboardController.js";
import authenticateToken from "../../middlewares/authMiddleware.js";
import authorizeTeacher from "../../middlewares/authorizeTeacher.js";

const router = express.Router();

router.use(authenticateToken, authorizeTeacher);

router.get("/", teacherDashboardController.getDashboard);

export default router;
