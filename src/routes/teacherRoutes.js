import express from "express";

import teacherController from "../controllers/teacherController.js";
import authenticateToken from "../middlewares/authMiddleware.js";
import authorizeAdmin from "../middlewares/authorizeAdmin.js";
import uploadTeacherPhoto from "../middlewares/teacherUploadMiddleware.js";

const router = express.Router();

router.use(authenticateToken, authorizeAdmin);
router.get("/options", teacherController.getTeacherOptions);
router.get("/", teacherController.getAllTeachers);
router.get("/:id", teacherController.getTeacherById);
router.post(
  "/",
  uploadTeacherPhoto.single("photo"),
  teacherController.createTeacher,
);
router.put(
  "/:id",
  uploadTeacherPhoto.single("photo"),
  teacherController.updateTeacher,
);
router.delete("/:id", teacherController.deleteTeacher);

export default router;
