import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { USER_ROLE } from "./common/types/user.types";
import { SYSTEM_MODE } from "./common/types/system.types";
import { ROUTES } from "./common/config/constant";

export default withAuth(
  function middleware(req) {//NOSONAR
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Not logged in → block protected routes
    if (!token) {
      if (pathname.startsWith("/admin") || pathname.startsWith("/candidate")) {
        return NextResponse.redirect(new URL("/login", req.url));
      }
      return NextResponse.next();
    }

    // Prevent logged-in users from accessing auth pages
    if (
      pathname === "/login" ||
      pathname === "/forgot-password" ||
      pathname === "/reset-password"
    ) {
      if (token.role === USER_ROLE.ADMIN) {
        return NextResponse.redirect(new URL(ROUTES.ADMIN.USERS_MANAGEMENT, req.url));
      }

      if (token.role === USER_ROLE.USER) {
        return NextResponse.redirect(new URL(ROUTES.CANDIDATE.MODES, req.url));
      }
    }

    // Admin trying to access candidate pages
    if (pathname.startsWith("/candidate") && token.role !== USER_ROLE.USER) {
      return NextResponse.redirect(new URL(ROUTES.ADMIN.USERS_MANAGEMENT, req.url));
    }

    // Candidate trying to access admin pages
    if (pathname.startsWith("/admin") && token.role !== USER_ROLE.ADMIN) {
      return NextResponse.redirect(new URL(ROUTES.CANDIDATE.MODES, req.url));
    }

    const modes = (token.modes as SYSTEM_MODE[]) || [];
    
    // Candidate trying to access unauthorized AI Training pages
    if (
      token.role === USER_ROLE.USER &&
      pathname.startsWith("/candidate/ai-training") &&
      !modes?.includes(SYSTEM_MODE.AI_TRAINING)
    ) {
      return NextResponse.redirect(new URL("/candidate/bootcamp", req.url));
    }

    // Candidate trying to access unauthorized Bootcamp pages
    if (
      token.role === USER_ROLE.USER &&
      pathname.startsWith("/candidate/bootcamp") &&
      !modes.includes(SYSTEM_MODE.BOOTCAMP)
    ) {
      return NextResponse.redirect(new URL("/candidate/ai-training", req.url));
    }

    // Candidate trying to access mode selection page unnecessarily
    if (token.role === USER_ROLE.USER && pathname === "/candidate/modes") {
      // If user has only one mode, directly send to that mode dashboard
      if (modes.length === 1) {
        if (modes.includes(SYSTEM_MODE.AI_TRAINING)) {
          return NextResponse.redirect(
            new URL("/candidate/ai-training", req.url),
          );
        }

        if (modes.includes(SYSTEM_MODE.BOOTCAMP)) {
          return NextResponse.redirect(new URL("/candidate/bootcamp", req.url));
        }
      }

      // If no modes assigned, fallback dashboard
      if (modes.length === 0) {
        return NextResponse.redirect(new URL("/candidate/dashboard", req.url));
      }

      // If both modes exist:
      // allow /candidate/modes page
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => true,
    },
  },
);

export const config = {
  matcher: [
    "/login",
    "/forgot-password",
    "/reset-password",
    "/admin/:path*",
    "/candidate/:path*",
  ],
};
