import { NextResponse } from "next/server";
import { dbGetDonations, dbCreateDonation, dbDeleteDonation, Donation } from "@/lib/db";

export async function GET() {
  try {
    const donations = await dbGetDonations();
    return NextResponse.json({ donations });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch donations" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { donor, item, category, quantity, unit, city, area, availableUntil, notes, donorId } = body;

    if (!item || !category || !quantity || !city || !area) {
      return NextResponse.json({ error: "Missing required donation fields." }, { status: 400 });
    }

    const id = `D-${Date.now().toString().slice(-6)}`;
    const newDonation: Donation = {
      id,
      donorId: donorId || "usr_anonymous",
      donor: donor || "Community Donor",
      item: item.trim(),
      category: category.trim(),
      quantity: Number(quantity),
      unit: unit || "items",
      city: city.trim(),
      area: area.trim(),
      availableUntil: availableUntil || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      notes: notes || "",
      status: "Available",
    };

    const created = await dbCreateDonation(newDonation);
    return NextResponse.json({ donation: created, message: "Donation added successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to create donation" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Donation ID required" }, { status: 400 });

    await dbDeleteDonation(id);
    return NextResponse.json({ success: true, message: "Donation deleted successfully." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete donation" }, { status: 500 });
  }
}
