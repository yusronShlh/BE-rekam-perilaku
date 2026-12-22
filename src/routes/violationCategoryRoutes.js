import express from "express";

import violationCategoryController from "../controllers/violationCategoryController.js";
import authenticateToken from "../middlewares/authMiddleware.js";
import authorizeAdmin from "../middlewares/authorizeAdmin.js";

const router = express.Router();

router.use(authenticateToken, authorizeAdmin);
router.get("/", violationCategoryController.getAllCategories);
router.get("/:id", violationCategoryController.getCategoryById);
router.post("/", violationCategoryController.createCategory);
router.put("/:id", violationCategoryController.updateCategory);
router.delete("/:id", violationCategoryController.deleteCategory);

export default router;
