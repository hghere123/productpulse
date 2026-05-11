import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";

export async function requireAuth(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required"));
  }

  try {
    const token = authHeader.replace("Bearer ", "");
    const payload = jwt.verify(token, env.jwtSecret);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { society: true }
    });

    if (!user) {
      return next(new AppError(401, "User not found"));
    }

    req.user = user;
    next();
  } catch (_error) {
    next(new AppError(401, "Invalid or expired token"));
  }
}

export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "You do not have access to this resource"));
    }

    next();
  };
