const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

dotenv.config({ path: path.join(__dirname, ".env") });

const User = require("./models/user");

const createSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);

    const { SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } =
      process.env;

    if (!SUPER_ADMIN_NAME || !SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD) {
      console.log(
        "Please add SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in src/.env",
      );
      process.exit(1);
    }

    const hashPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 10);

    // If this email already belongs to the first Employee account,
    // this one-time script can promote that account to Super Admin.
    let user = await User.findOne({
      email: SUPER_ADMIN_EMAIL.toLowerCase().trim(),
    });

    if (!user)
      user = await User.findOne({
        email: "rag@gmail.com",
        role: "Super Admin",
      });
    if (user && user.role !== "Super Admin")
      throw new Error("Seed email belongs to a non-admin account");
    if (user) {
      user.email = SUPER_ADMIN_EMAIL.toLowerCase().trim();
      user.name = SUPER_ADMIN_NAME;
      user.password = hashPassword;
      user.role = "Super Admin";
      user.organizationId = undefined;
      user.departmentId = undefined;
      await user.save();

      console.log("Existing account promoted to Super Admin successfully");
    } else {
      await User.create({
        name: SUPER_ADMIN_NAME,
        email: SUPER_ADMIN_EMAIL.toLowerCase().trim(),
        password: hashPassword,
        role: "Super Admin",
      });

      console.log("Super Admin created successfully");
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.log("Super Admin creation failed:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

createSuperAdmin();