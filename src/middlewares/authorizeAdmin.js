function authorizeAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Akses hanya untuk admin",
    });
  }

  next();
}

export default authorizeAdmin;