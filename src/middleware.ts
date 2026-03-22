import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  const session = await auth()
  
  const isAuthPage = request.nextUrl.pathname.startsWith("/login")
  const isAdminPage = request.nextUrl.pathname.startsWith("/admin")

  if (isAuthPage) {
    if (session) {
      return NextResponse.redirect(new URL("/admin", request.url))
    }
    return null
  }

  if (isAdminPage) {
    if (!session) {
      let from = request.nextUrl.pathname
      if (request.nextUrl.search) {
        from += request.nextUrl.search
      }
      return NextResponse.redirect(
        new URL(`/login?from=${encodeURIComponent(from)}`, request.url)
      )
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
}
