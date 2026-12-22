import multer from "multer";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

import { STUDENT_PHOTO_DIR, MAX_FILE_SIZE } from "../config/upload.js";

fs.mkdirSync(STUDENT_PHOTO_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, STUDENT_PHOTO_DIR);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    const error = new Error("Format foto harus JPG, PNG, atau WEBP");

    error.status = 400;
    return cb(error);
  }

  cb(null, true);
};

const studentUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

export default studentUploadMiddleware;
