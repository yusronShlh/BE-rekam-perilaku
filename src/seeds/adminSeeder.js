
async function seedAdmin(db) {
  const { User } = db;

  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  // Validate environment configuration
  if (!username || !password) {
    throw new Error(
      "ADMIN_USERNAME and ADMIN_PASSWORD must be configured in .env",
    );
  }

  if (password.length < 12) {
    throw new Error(
      "ADMIN_PASSWORD must contain at least 12 characters",
    );
  }

  // Check existing admin
  const existingAdmin = await User.findOne({
    where: { username },
  });

  if (existingAdmin) {
    console.log("ℹ️ Admin account already exists. Skipping seeder.");
    return;
  }

  // Create initial admin
  await User.create({
    username,
    passwordHash: password,
    role: "admin",
  });

  console.log("✅ Initial admin account created");
}

export default seedAdmin;
