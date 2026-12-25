import { NextResponse } from "next/server";
import { initDb, isNeonConfigured } from "@/lib/db";

export async function GET() {
  const isNeon = isNeonConfigured();
  const res = await initDb();

  return NextResponse.json({
    neonConnected: isNeon,
    result: res,
  });
}

export async function POST() {
  const isNeon = isNeonConfigured();
  const res = await initDb();

  return NextResponse.json({
    neonConnected: isNeon,
    result: res,
  });
}
