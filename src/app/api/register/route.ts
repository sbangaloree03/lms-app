import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { registerSchema } from "@/lib/validators";
import { createUser } from "@/services/user.service";

// POST /api/register  { name, email, password, role }
export const POST = withErrorHandling(async (req) => {
  const data = registerSchema.parse(await req.json()); // throws ZodError -> 400
  const user = await createUser(data);
  return NextResponse.json({ user }, { status: 201 });
});
