import fs from "fs";
import path from "node:path";

export const UPLOAD_ROOT = path.resolve(
  process.env.UPLOAD_DIR || "/mnt/cloud/SDQ/uploads",
);

export const TEACHER_PHOTO_DIR = path.join(UPLOAD_ROOT, "teacher-profile");
export const STUDENT_PHOTO_DIR = path.join(UPLOAD_ROOT, "student-profile");

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// Pastikan direktori tersedia.
fs.mkdirSync(TEACHER_PHOTO_DIR, { recursive: true });
fs.mkdirSync(STUDENT_PHOTO_DIR, { recursive: true });
