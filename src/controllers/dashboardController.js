import dashboardService from "../services/dashboardService.js";

import { getTodayDate } from "../utils/dateHelper.js";

// Validasi format bulan YYYY-MM.
function isValidMonth(month) {
  if (typeof month !== "string") {
    return false;
  }

  const match = month.match(/^(\d{4})-(\d{2})$/);

  if (!match) {
    return false;
  }

  const monthNumber = Number(match[2]);

  return monthNumber >= 1 && monthNumber <= 12;
}

// GET /api/dashboard/admin
// GET /api/dashboard/admin?month=2026-11
async function getAdminDashboard(req, res, next) {
  try {
    // Jika bulan tidak dikirim, gunakan bulan sekarang.
    const month = req.query.month || getTodayDate().slice(0, 7);

    if (!isValidMonth(month)) {
      return res.status(400).json({
        message: "Format bulan tidak valid. Gunakan format YYYY-MM",
      });
    }

    const result = await dashboardService.getAdminDashboard(month);

    return res.status(200).json({
      message: "Data dashboard admin berhasil diambil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getAdminDashboard,
};
