import { NextResponse } from "next/server";
import { deleteMediaAssetById } from "@/lib/cms";
import { requireAdminApi } from "@/lib/cms-api";
import { deleteUploadedFile } from "@/lib/uploads";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  const deleted = await deleteMediaAssetById(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Media asset not found." },
      { status: 404 },
    );
  }

  await deleteUploadedFile(deleted.filename);
  return NextResponse.json({ ok: true });
}
