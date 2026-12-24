import { NextResponse } from "next/server";
import { getAdminRole, isAdminAuthenticated } from "@/lib/adminAuth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const role = await getAdminRole();
  return NextResponse.json({ authenticated, role });
}