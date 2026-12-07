import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";

function argument(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : "";
}

async function main() {
  const name = argument("name");
  const email = argument("email").toLowerCase();
  const password = argument("password");
  if (!name || !email || password.length < 12) {
    throw new Error('Usage: npm run create-admin -- --name "Name" --email admin@example.com --password "12+ characters"');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const exists = await User.exists({ email });
  if (exists) throw new Error("That email already exists; no account was changed.");
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: "admin" });
  console.log(`Created admin account: ${user.email}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
