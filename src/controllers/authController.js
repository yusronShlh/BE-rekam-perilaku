import authService from "../services/authService.js";
import generateToken from "../utils/generateToken.js";

async function login(req, res) {
  const { username, password } = req.body;

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: "Username dan password wajib diisi",
    });
  }

  const user = await authService.login(
    username.trim(),
    password,
  );

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Username atau password salah",
    });
  }

  const token = generateToken(user);

  return res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    },
  });
}

async function me(req, res) {
  return res.status(200).json({
    success: true,
    message: "Berhasil mendapatkan data pengguna",
    data: {
      user: req.user,
    },
  });
}

export default {
  login,
  me,
};