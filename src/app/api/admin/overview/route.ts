import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest } from "@/lib/admin-api";
import { adminGetOverviewStats, adminGetSiteSettings } from "@/lib/data";
import {
  getGoogleBusinessProfileStatus,
  getIntegrationStatusOverview,
} from "@/lib/integrations";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;

  const [stats, settings, gbpStatus] = await Promise.all([
    adminGetOverviewStats(),
    adminGetSiteSettings(),
    getGoogleBusinessProfileStatus(),
  ]);

  const integrations = getIntegrationStatusOverview(settings);
  return NextResponse.json({ stats, integrations, gbpStatus });
}
