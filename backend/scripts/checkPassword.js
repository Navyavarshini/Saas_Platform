import bcrypt from "bcrypt";

const hash = "$2b$10$ZxZ4bIoRnQzwumKNY39hdeUNHx2QW.cU4u3jHv3YUP3wAqm.8QU3O";
const password = "Admin@123"; // password you are typing

const match = await bcrypt.compare(password, hash);
console.log("Password match:", match);