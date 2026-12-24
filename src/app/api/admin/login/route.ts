import { NextRequest, NextResponse } from "next/server";
import { createAdminSession } from "@/lib/adminAuth";

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (body.password === process.env.ADMIN_PASSWORD) {
    await createAdminSession("admin");
    return NextResponse.json({ success: true, role: "admin" });
  }

  if (body.password === (process.env.DEMO_PASSWORD ?? "demo12345")) {
    await createAdminSession("demo");
    return NextResponse.json({ success: true, role: "demo" });
  }

  return NextResponse.json({ error: "Wrong password" }, { status: 401 });
}