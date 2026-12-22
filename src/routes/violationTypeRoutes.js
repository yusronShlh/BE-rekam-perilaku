import express from "express";

import violationTypeController from "../controllers/violationTypeController.js";
import authenticateToken from "../middlewares/authMiddleware.js";
import authorizeAdmin from "../middlewares/authorizeAdmin.js";

const router = express.Router();

router.use(authenticateToken, authorizeAdmin);
router.get("/", violationTypeController.getAllViolationTypes);
router.get("/:id", violationTypeController.getViolationTypeById);
router.post("/", violationTypeController.createViolationType);
router.put("/:id", violationTypeController.updateViolationType);
router.delete("/:id", violationTypeController.deleteViolationType);

export default router;
