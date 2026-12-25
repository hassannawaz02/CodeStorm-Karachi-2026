import { NextResponse } from "next/server";
import { dbGetVolunteerProfiles, dbCreateVolunteerProfile } from "@/lib/db";

export async function GET() {
  try {
    const profiles = await dbGetVolunteerProfiles();
    return NextResponse.json({ profiles });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch volunteer profiles" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, skills, availability, preferredCategories, bio, experience } = body;
    
    if (!userId || !body.name) {
      return NextResponse.json({ error: "userId and name are required" }, { status: 400 });
    }
    
    const profile = await dbCreateVolunteerProfile(userId, {
      skills: skills || [],
      availability: availability || [],
      preferredCategories: preferredCategories || [],
      bio: bio || "",
      experience: experience || ""
    });
    
    return NextResponse.json({ profile }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create volunteer profile" }, { status: 500 });
  }
}
