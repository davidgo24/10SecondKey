import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import type { KeyRequest } from "@/lib/types";
import { toIsoUtc } from "@/lib/timestamp";

export const dynamic = "force-dynamic";

// GET /api/requests?status=active
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status");

    let query = "SELECT * FROM key_requests";
    const params: string[] = [];

    if (statusFilter === "active") {
      query += " WHERE status NOT IN ('returned', 'cancelled')";
    } else if (statusFilter === "returned") {
      query += " WHERE status = 'returned'";
    } else if (statusFilter === "history") {
      query += " WHERE status IN ('returned', 'cancelled')";
    }

    if (statusFilter === "returned") {
      query += " ORDER BY returned_at DESC";
    } else if (statusFilter === "history") {
      query += " ORDER BY COALESCE(returned_at, cancelled_at) DESC";
    } else {
      query += " ORDER BY requested_at DESC";
    }

    const stmt = db.prepare(query);
    const rows = params.length
      ? stmt.all(...params)
      : stmt.all();

    const requests: KeyRequest[] = (rows as Record<string, unknown>[]).map(
      (row) => ({
        id: row.id as number,
        vehicle_label: row.vehicle_label as string,
        mechanic_name: row.mechanic_name as string,
        status: row.status as KeyRequest["status"],
        requested_at: toIsoUtc(row.requested_at as string) ?? (row.requested_at as string),
        delivering_at: toIsoUtc(row.delivering_at as string) ?? row.delivering_at as string | null,
        delivered_at: toIsoUtc(row.delivered_at as string) ?? row.delivered_at as string | null,
        returned_at: toIsoUtc(row.returned_at as string) ?? row.returned_at as string | null,
        cancelled_at: toIsoUtc(row.cancelled_at as string) ?? row.cancelled_at as string | null,
      })
    );

    return NextResponse.json(requests);
  } catch (error) {
    console.error("GET /api/requests error:", error);
    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}

// POST /api/requests
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vehicle_label, mechanic_name } = body;

    if (!vehicle_label || !mechanic_name) {
      return NextResponse.json(
        { error: "vehicle_label and mechanic_name are required" },
        { status: 400 }
      );
    }

    const stmt = db.prepare(`
      INSERT INTO key_requests (vehicle_label, mechanic_name, status)
      VALUES (?, ?, 'requested')
    `);

    const result = stmt.run(
      String(vehicle_label).trim(),
      String(mechanic_name).trim()
    );

    const row = db
      .prepare("SELECT * FROM key_requests WHERE id = ?")
      .get(result.lastInsertRowid) as Record<string, unknown>;

    const created: KeyRequest = {
      id: row.id as number,
      vehicle_label: row.vehicle_label as string,
      mechanic_name: row.mechanic_name as string,
      status: "requested",
      requested_at: toIsoUtc(row.requested_at as string) ?? (row.requested_at as string),
      delivering_at: toIsoUtc(row.delivering_at as string) ?? row.delivering_at as string | null,
      delivered_at: toIsoUtc(row.delivered_at as string) ?? row.delivered_at as string | null,
      returned_at: toIsoUtc(row.returned_at as string) ?? row.returned_at as string | null,
      cancelled_at: toIsoUtc(row.cancelled_at as string) ?? row.cancelled_at as string | null,
    };

    return NextResponse.json(created);
  } catch (error) {
    console.error("POST /api/requests error:", error);
    return NextResponse.json(
      { error: "Failed to create request" },
      { status: 500 }
    );
  }
}
