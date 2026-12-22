import path from "node:path";
import { unlink } from "node:fs/promises";
import { UPLOAD_ROOT } from "../config/upload.js";

async function deleteUploadedFile(relativePath) {
  if (!relativePath) return;

  const absolutePath = path.resolve(
    UPLOAD_ROOT,
    relativePath,
  );

  // Mencegah path traversal di luar folder upload.
  if (!absolutePath.startsWith(`${UPLOAD_ROOT}${path.sep}`)) {
    throw new Error("Invalid upload file path");
  }

  try {
    await unlink(absolutePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

export default deleteUploadedFile;