import teacherDashboardService from "../../services/teachers/teacherDashboardService.js";

async function getDashboard(req, res, next) {
  try {
    const result = await teacherDashboardService.getTeacherDashboard();

    return res.status(200).json({
      success: true,
      message: "Dashboard guru berhasil diambil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getDashboard,
};
