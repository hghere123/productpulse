import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/appError.js";
import { loginSchema, registerSchema } from "../validators/authValidators.js";

const router = Router();

function signToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, env.jwtSecret, { expiresIn: "8h" });
}

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

router.post(
  "/login",
  validate({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    const { email, password } = req.validatedBody;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password");
    }

    res.json({ token: signToken(user), user: serializeUser(user) });
  })
);

router.post(
  "/register",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: registerSchema }),
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.validatedBody;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { name, email, passwordHash, role } });
    res.status(201).json({ user: serializeUser(user) });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: serializeUser(req.user) });
  })
);

export default router;
