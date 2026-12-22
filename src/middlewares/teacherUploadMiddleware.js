import multer from "multer";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";

import {
  TEACHER_PHOTO_DIR,
  MAX_FILE_SIZE,
} from "../config/upload.js";

// Pastikan folder tersedia.
mkdirSync(TEACHER_PHOTO_DIR, { recursive: true });

const allowedMimeTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, TEACHER_PHOTO_DIR);
  },

  filename: (req, file, cb) => {
    const extension = allowedMimeTypes[file.mimetype];

    cb(null, `${randomUUID()}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes[file.mimetype]) {
    return cb(
      new Error("Format foto harus JPG, PNG, atau WEBP"),
    );
  }

  cb(null, true);
};

const uploadTeacherPhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
});

export default uploadTeacherPhoto;