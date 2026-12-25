import { NextResponse } from "next/server";
import { dbGetUserByEmail, dbCreateUser, UserRole } from "@/lib/db";
import { hashPassword, createSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, role, city, area, phone } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Missing required fields (name, email, password, role)." }, { status: 400 });
    }

    const validRoles: UserRole[] = ["VOLUNTEER", "DONOR", "ORGANIZATION", "BENEFICIARY"];
    if (!validRoles.includes(role as UserRole)) {
      return NextResponse.json({ error: "Invalid role. Admin accounts cannot be created from signup." }, { status: 400 });
    }

    const existingUser = await dbGetUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newUser = await dbCreateUser({
      id: userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role: role as UserRole,
      city: (city || "Karachi").trim(),
      area: (area || "General").trim(),
      phone: phone ? String(phone).trim() : undefined,
    });

    const token = createSessionToken(newUser);

    const response = NextResponse.json({
      message: "Account created successfully.",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        city: newUser.city,
        area: newUser.area,
        phone: newUser.phone,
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
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Failed to process signup request." }, { status: 500 });
  }
}
