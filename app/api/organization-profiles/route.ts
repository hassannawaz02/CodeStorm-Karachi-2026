import { NextResponse } from "next/server";
import { dbGetOrganizationProfiles, dbCreateOrganizationProfile } from "@/lib/db";

export async function GET() {
  try {
    const profiles = await dbGetOrganizationProfiles();
    return NextResponse.json({ profiles });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch organization profiles" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, name, description, contactInfo } = body;
    
    if (!userId || !name) {
      return NextResponse.json({ error: "userId and name are required" }, { status: 400 });
    }
    
    const profile = await dbCreateOrganizationProfile(userId, {
      name,
      description: description || "",
      contactInfo: contactInfo || {}
    });
    
    return NextResponse.json({ profile }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create organization profile" }, { status: 500 });
  }
}
