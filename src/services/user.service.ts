import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
import type { RegisterInput } from "@/lib/validators";

export async function createUser({ name, email, password, role }: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "An account with this email already exists");

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, password: hashed, role } });
  return { id: user.id, name: user.name, email: user.email, role: user.role }; // never return the hash
}
