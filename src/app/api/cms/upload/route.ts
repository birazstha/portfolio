import { NextResponse } from "next/server";
import { recordMediaAsset } from "@/lib/cms";
import { requireAdminApi } from "@/lib/cms-api";
import { saveUploadedFile } from "@/lib/uploads";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawKind = formData.get("kind");
    const kind = rawKind === "cv" ? "cv" : "image";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 },
      );
    }

    const saved = await saveUploadedFile(file, kind);
    const asset = await recordMediaAsset(saved);

    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload file.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
