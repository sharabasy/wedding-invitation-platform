import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

function isAdmin(request: NextRequest) {
  return request.headers.get("x-admin-password") === process.env.ADMIN_PASSWORD;
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const type = String(formData.get("type") || "file");
  const extension = file.name.split(".").pop() || "bin";
  const fileName = `${type}-${Date.now()}.${extension}`;

  const { error } = await supabaseAdmin.storage
    .from("wedding-media")
    .upload(fileName, file, {
      upsert: true,
      contentType: file.type,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data } = supabaseAdmin.storage
    .from("wedding-media")
    .getPublicUrl(fileName);

  return NextResponse.json({
    url: data.publicUrl,
  });
}