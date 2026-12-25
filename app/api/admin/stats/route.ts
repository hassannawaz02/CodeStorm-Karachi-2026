import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("aidmatch_session")?.value;
    const session = token ? verifySessionToken(token) : null;
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sql = getDb();
    if (!sql) {
      return NextResponse.json({ stats: { users: 0, donations: 0, needs: 0, matches: 0, organizations: 0, beneficiaries: 0 }, mode: "memory" });
    }

    const [users, donations, needs, matches] = await Promise.all([
      sql`SELECT COUNT(*)::int as c FROM users`,
      sql`SELECT COUNT(*)::int as c FROM donations`,
      sql`SELECT COUNT(*)::int as c FROM needs`,
      sql`SELECT COUNT(*)::int as c FROM matches`,
    ]);

    let organizations: any[] = [{ c: 0 }];
    let beneficiaries: any[] = [{ c: 0 }];
    try { organizations = await sql`SELECT COUNT(*)::int as c FROM organization_profiles` as any[]; } catch {}
    try { beneficiaries = await sql`SELECT COUNT(*)::int as c FROM beneficiaries` as any[]; } catch {}

    return NextResponse.json({
      stats: {
        users: users[0]?.c || 0,
        donations: donations[0]?.c || 0,
        needs: needs[0]?.c || 0,
        matches: matches[0]?.c || 0,
        organizations: organizations[0]?.c || 0,
        beneficiaries: beneficiaries[0]?.c || 0,
      },
      mode: "neon"
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 });
  }
}
