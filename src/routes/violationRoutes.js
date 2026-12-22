import express from "express";

import violationController from "../controllers/violationController.js";
import authenticateToken from "../middlewares/authMiddleware.js";
import authorizeAdmin from "../middlewares/authorizeAdmin.js";

const router = express.Router();

router.use(authenticateToken, authorizeAdmin);

// Options harus diletakkan sebelum route /:id.
router.get("/options", violationController.getViolationOptions);

router.get("/", violationController.getAllViolations);
router.get("/:id", violationController.getViolationById);
router.post("/", violationController.createViolation);
router.put("/:id", violationController.updateViolation);
router.delete("/:id", violationController.deleteViolation);

export default router;
