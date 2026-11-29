// Edge-safe Auth.js config (no Prisma / bcrypt here) so it can run in middleware.
// Session strategy "jwt": after login, user id + role are stored in a signed,
// encrypted JWT cookie. No session table is needed in the database.
import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true, // needed for `npm start` / non-Vercel hosts (Vercel is trusted automatically)
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 }, // 1 day
  callbacks: {
    // Runs when the JWT is created/updated: copy our custom fields into the token
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    // Runs whenever the session is read: expose token fields to the app
    session({ session, token }) {
      if (session.user && token.id && token.role) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  providers: [], // real providers are added in src/auth.ts
} satisfies NextAuthConfig;
