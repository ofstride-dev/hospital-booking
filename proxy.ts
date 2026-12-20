import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const expected =
    process.env.ADMIN_USER && process.env.ADMIN_PASSWORD
      ? `Basic ${Buffer.from(
          `${process.env.ADMIN_USER}:${process.env.ADMIN_PASSWORD}`
        ).toString("base64")}`
      : "";

  if (!expected || request.headers.get("authorization") !== expected) {
    return new NextResponse("Unauthorized", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Clinic dashboard", charset="UTF-8"',
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};