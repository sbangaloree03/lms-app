// Helpers used by every API route (the "controller" layer).
import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { logger } from "@/lib/logger";
import { fieldErrors } from "@/lib/validators";

// Throw this from services for expected errors (404, 403, 409 ...)
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Route context: in Next.js 15, params is a Promise
export type RouteContext<P = Record<string, string>> = { params: Promise<P> };

// Wraps a route handler so that every error becomes a clean JSON response
export function withErrorHandling<P = Record<string, string>>(
  handler: (req: NextRequest, ctx: RouteContext<P>) => Promise<Response>
) {
  return async (req: NextRequest, ctx: RouteContext<P>): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ZodError) {
        return NextResponse.json({ error: "Validation failed", fields: fieldErrors(err) }, { status: 400 });
      }
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      // Unknown error: log full details on the server, show a generic message to the user
      const e = err as Error;
      logger.error("Unhandled API error", { path: req.nextUrl?.pathname, message: e.message, stack: e.stack });
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

// Reads the session (JWT) and optionally checks the role
export async function requireUser(role?: Role) {
  const session = await auth();
  if (!session?.user) throw new ApiError(401, "Please log in first");
  if (role && session.user.role !== role) throw new ApiError(403, "You are not allowed to do this");
  return session.user;
}
