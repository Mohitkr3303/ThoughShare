import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "./lib/nextAuth";

export async function proxy(request: NextRequest) {
  const token = await getServerSession(authOptions);

  const isLoggedIn = !!token;

  if (!isLoggedIn) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};