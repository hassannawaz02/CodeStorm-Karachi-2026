import { NextResponse } from "next/server";
import { dbGetBeneficiaries, dbCreateBeneficiary } from "@/lib/db";

export async function GET() {
  try {
    const beneficiaries = await dbGetBeneficiaries();
    return NextResponse.json({ beneficiaries });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, location, peopleCount, assistanceNeeded, urgency, consent } = body;
    if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });
    const b = await dbCreateBeneficiary({ name, location, peopleCount, assistanceNeeded, urgency, consent });
    return NextResponse.json({ beneficiary: b }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}
