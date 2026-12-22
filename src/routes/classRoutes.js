import express from "express";

import classController from "../controllers/classController.js";
import authenticateToken from "../middlewares/authMiddleware.js";
import authorizeAdmin from "../middlewares/authorizeAdmin.js";

const router = express.Router();

// Semua endpoint kelas hanya bisa diakses admin.
router.use(authenticateToken, authorizeAdmin);

router.get("/", classController.getAllClasses);
router.get("/:id", classController.getClassById);

router.post("/", classController.createClass);
router.put("/:id", classController.updateClass);

router.delete("/:id", classController.deleteClass);

export default router;
