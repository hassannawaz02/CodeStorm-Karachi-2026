import { NextResponse } from "next/server";
import { dbGetUserByEmail, UserRole } from "@/lib/db";
import { comparePassword, createSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, expectedRole } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = await dbGetUserByEmail(email);

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Role check if specified
    if (expectedRole && user.role !== expectedRole) {
      return NextResponse.json({
        error: `Account exists as ${user.role}, not ${expectedRole}. Please switch role or log in with matching account.`
      }, { status: 403 });
    }

    const isValid = await comparePassword(password, user.passwordHash);

    if (!isValid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = createSessionToken(user);

    const response = NextResponse.json({
      message: "Login successful.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        city: user.city,
        area: user.area,
        phone: user.phone,
      },
    });

    response.cookies.set("aidmatch_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Failed to process login request." }, { status: 500 });
  }
}
