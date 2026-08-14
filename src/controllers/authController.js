import { prisma } from "../config/db.js";
import generateToken from "../utils/generateToken.js";
import bcrypt from "bcryptjs";

//register controller
export const createAccount = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "email and password are required" });
  }
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      return res
        .status(409)
        .json({ success: false, message: "email already exists" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);
    const createUserAccount = await prisma.user.create({
      data: { email, password: hashPassword },
    });

    const token = generateToken(createUserAccount.id, res);

    return res
      .status(201)
      .json({
        success: true,
        message: "Account created successfully",
        data: { id: createUserAccount.id, email: createUserAccount.email },
        token,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};

//login controller
export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "invalid email or password",
      });
    }
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: "invalid email or password",
      });
    }
    const token = generateToken(user.id, res);
    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: { id: user.id, email: user.email },
      token,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};

//logout controller
export const logout = (req, res) => {
  res.clearCookie("jwt");
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};
