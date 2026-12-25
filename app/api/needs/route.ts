import { NextResponse } from "next/server";
import { dbGetNeeds, dbCreateNeed, dbDeleteNeed, Need } from "@/lib/db";

export async function GET() {
  try {
    const needs = await dbGetNeeds();
    return NextResponse.json({ needs });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch needs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { organization, item, category, quantity, unit, city, area, urgency, neededBy, notes, orgId } = body;

    if (!item || !category || !quantity || !city || !area || !urgency) {
      return NextResponse.json({ error: "Missing required welfare request fields." }, { status: 400 });
    }

    const id = `N-${Date.now().toString().slice(-6)}`;
    const newNeed: Need = {
      id,
      orgId: orgId || "usr_anonymous",
      organization: organization || "Community Organization",
      item: item.trim(),
      category: category.trim(),
      quantity: Number(quantity),
      unit: unit || "items",
      city: city.trim(),
      area: area.trim(),
      urgency: urgency || "Normal",
      neededBy: neededBy || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      notes: notes || "",
      status: "Open",
    };

    const created = await dbCreateNeed(newNeed);
    return NextResponse.json({ need: created, message: "Welfare request added successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create need" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Need ID required" }, { status: 400 });

    await dbDeleteNeed(id);
    return NextResponse.json({ success: true, message: "Welfare request deleted successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete need" }, { status: 500 });
  }
}
