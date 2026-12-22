import bcrypt from "bcrypt";
import db from "../models/index.js";

async function login(username, password) {
  const user = await db.User.findOne({
    where: { username },
  });

  if (!user) {
    return null;
  }

  const passwordValid = await bcrypt.compare(
    password,
    user.passwordHash,
  );

  if (!passwordValid) {
    return null;
  }

  return user;
}

export default {
  login,
};