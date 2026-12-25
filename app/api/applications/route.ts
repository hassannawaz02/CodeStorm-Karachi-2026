import { NextResponse } from "next/server";
import { dbGetVolunteerApplications, dbCreateVolunteerApplication } from "@/lib/db";

export async function GET() {
  try {
    const applications = await dbGetVolunteerApplications();
    return NextResponse.json({ applications });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { volunteerId, opportunityId } = body;
    if (!volunteerId || !opportunityId) return NextResponse.json({ error: "volunteerId and opportunityId required" }, { status: 400 });
    const app = await dbCreateVolunteerApplication(volunteerId, opportunityId);
    return NextResponse.json({ application: app }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}
