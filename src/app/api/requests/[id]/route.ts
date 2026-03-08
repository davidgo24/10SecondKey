import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import type { KeyRequest } from "@/lib/types";
import { toIsoUtc } from "@/lib/timestamp";

export const dynamic = "force-dynamic";

// PATCH /api/requests/:id
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = ["requested", "in_transit", "checked_out", "returned", "cancelled"];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Valid status is required" },
        { status: 400 }
      );
    }

    const idNum = parseInt(id, 10);
    if (isNaN(idNum)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const existing = db
      .prepare("SELECT * FROM key_requests WHERE id = ?")
      .get(idNum) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const now = new Date().toISOString();
    let deliveringAt = existing.delivering_at as string | null;
    let deliveredAt = existing.delivered_at as string | null;
    let returnedAt = existing.returned_at as string | null;
    let cancelledAt = existing.cancelled_at as string | null;

    if (status === "in_transit") {
      deliveringAt = now;
    } else if (status === "checked_out") {
      deliveredAt = now;
    } else if (status === "returned") {
      returnedAt = now;
    } else if (status === "cancelled") {
      cancelledAt = now;
    }

    db.prepare(`
      UPDATE key_requests
      SET status = ?, delivering_at = ?, delivered_at = ?, returned_at = ?, cancelled_at = ?
      WHERE id = ?
    `).run(status, deliveringAt, deliveredAt, returnedAt, cancelledAt, idNum);

    const row = db
      .prepare("SELECT * FROM key_requests WHERE id = ?")
      .get(idNum) as Record<string, unknown>;

    const updated: KeyRequest = {
      id: row.id as number,
      vehicle_label: row.vehicle_label as string,
      mechanic_name: row.mechanic_name as string,
      status: row.status as KeyRequest["status"],
      requested_at: toIsoUtc(row.requested_at as string) ?? (row.requested_at as string),
      delivering_at: toIsoUtc(row.delivering_at as string) ?? row.delivering_at as string | null,
      delivered_at: toIsoUtc(row.delivered_at as string) ?? row.delivered_at as string | null,
      returned_at: toIsoUtc(row.returned_at as string) ?? row.returned_at as string | null,
      cancelled_at: toIsoUtc(row.cancelled_at as string) ?? row.cancelled_at as string | null,
    };

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/requests/:id error:", error);
    return NextResponse.json(
      { error: "Failed to update request" },
      { status: 500 }
    );
  }
}
