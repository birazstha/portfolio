import { connection, NextResponse } from "next/server";
import { countAdminUsers, getCurrentAdmin } from "@/lib/auth";
import { checkDatabaseHealth } from "@/lib/db";

export async function GET() {
  await connection();
  const health = await checkDatabaseHealth();
  if (!health.connected) {
    return NextResponse.json({
      dbConnected: false,
      dbConfigured: health.configured,
      dbError: health.error,
      needsSetup: false,
      user: null,
    });
  }

  const [userCount, user] = await Promise.all([
    countAdminUsers(),
    getCurrentAdmin(),
  ]);

  return NextResponse.json({
    dbConnected: true,
    dbConfigured: true,
    needsSetup: userCount === 0,
    user,
  });
}
