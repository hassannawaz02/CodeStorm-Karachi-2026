import { NextResponse } from "next/server";
import { dbGetMatches, dbSaveMatches, dbUpdateMatchStatus, Match } from "@/lib/db";

export async function GET() {
  try {
    const matches = await dbGetMatches();
    return NextResponse.json({ matches });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch matches" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { matches } = body;
    if (!Array.isArray(matches)) {
      return NextResponse.json({ error: "Matches array required" }, { status: 400 });
    }

    const saved = await dbSaveMatches(matches);
    return NextResponse.json({ matches: saved, message: "Matches updated successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to save matches" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body;
    if (!id || !status) {
      return NextResponse.json({ error: "Match ID and status required" }, { status: 400 });
    }

    await dbUpdateMatchStatus(id, status);
    return NextResponse.json({ success: true, message: "Match status updated successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update match status" }, { status: 500 });
  }
}
