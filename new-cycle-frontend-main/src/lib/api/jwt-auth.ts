import { cookies } from "next/headers";
import { envServer } from "../env.server";

const TOKEN_NAME = "auth_token";
const TOKEN_MAX_AGE = 60 * 60 * 24;

interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none";
  maxAge?: number;
  path?: string;
}

export async function setAuthToken(token: string): Promise<void> {
  const cookieStore = await cookies();

  const options: CookieOptions = {
    httpOnly: true,
    secure: envServer.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: TOKEN_MAX_AGE,
    path: "/",
  };

  cookieStore.set(TOKEN_NAME, token, options);
}

export async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(TOKEN_NAME);
  return cookie?.value;
}

export async function removeAuthToken(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(TOKEN_NAME);
}

export async function hasAuthToken(): Promise<boolean> {
  const token = await getAuthToken();
  return !!token;
}
