import { NextRequest, NextResponse } from "next/server";
import { createAdminSession } from "@/lib/adminAuth";

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (body.password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }

  await createAdminSession();

  return NextResponse.json({ success: true });
}