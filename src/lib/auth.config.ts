import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user
      const isAdminPage = request.nextUrl.pathname.startsWith("/admin")
      const isAuthPage = request.nextUrl.pathname.startsWith("/login")

      if (isAuthPage) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/admin", request.nextUrl))
        }
        return true
      }

      if (isAdminPage) {
        if (!isLoggedIn) {
          const from = request.nextUrl.pathname + request.nextUrl.search
          return Response.redirect(
            new URL(`/login?from=${encodeURIComponent(from)}`, request.nextUrl)
          )
        }
        return true
      }

      return true
    },
  },
  providers: [], // Providers are added in the full auth.ts
} satisfies NextAuthConfig
