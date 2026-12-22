async function seedTeacher(db) {
  const { User } = db;

  const username = process.env.TEACHER_USERNAME;
  const password = process.env.TEACHER_PASSWORD;

  // Validasi konfigurasi environment.
  if (!username || !password) {
    throw new Error(
      "TEACHER_USERNAME and TEACHER_PASSWORD must be configured in .env",
    );
  }

  if (password.length < 12) {
    throw new Error("TEACHER_PASSWORD must contain at least 12 characters");
  }

  // Periksa apakah username sudah digunakan.
  const existingUser = await User.findOne({
    where: { username },
  });

  if (existingUser) {
    if (existingUser.role !== "teacher") {
      throw new Error("TEACHER_USERNAME is already used by another role");
    }

    console.log("ℹ️ Teacher account already exists. Skipping seeder.");

    return;
  }

  // Buat akun guru.
  await User.create({
    username,
    passwordHash: password,
    role: "teacher",
  });

  console.log("✅ Initial teacher account created");
}

export default seedTeacher;
