import { NextResponse } from "next/server";
import { dbGetVolunteerOpportunities, dbCreateVolunteerOpportunity } from "@/lib/db";

export async function GET() {
  try {
    const opportunities = await dbGetVolunteerOpportunities();
    return NextResponse.json({ opportunities });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, title, description, requiredSkills, location, date, requiredVolunteers, maxVolunteers } = body;
    if (!organizationId || !title) return NextResponse.json({ error: "organizationId and title required" }, { status: 400 });
    const op = await dbCreateVolunteerOpportunity(organizationId, { title, description, requiredSkills, location, date, requiredVolunteers: Number(requiredVolunteers||1), maxVolunteers });
    return NextResponse.json({ opportunity: op }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}
