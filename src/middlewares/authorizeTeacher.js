function authorizeTeacher(req, res, next) {
  if (!req.user || req.user.role !== "teacher") {
    return res.status(403).json({
      success: false,
      message: "Akses hanya untuk guru",
    });
  }

  next();
}

export default authorizeTeacher;
