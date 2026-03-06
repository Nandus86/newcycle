import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { removeAuthToken } from "@/lib/api/jwt-auth";

export async function GET() {
  try {
    await removeAuthToken();

    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const origin = `${protocol}://${host}`;

    return NextResponse.redirect(new URL("/", origin));
  } catch (error) {
    console.error("Error invalidating token:", error);

    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const origin = `${protocol}://${host}`;

    return NextResponse.redirect(new URL("/", origin));
  }
}
