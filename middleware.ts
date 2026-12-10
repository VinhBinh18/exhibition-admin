import {
  applyIntegrationCors,
  integrationPreflightResponse,
  isIntegrationApiPath,
} from "@/lib/api/integration-cors";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isIntegrationApiPath(pathname)) {
    const origin = request.headers.get("origin");
    if (request.method === "OPTIONS") {
      return integrationPreflightResponse(origin);
    }
    return applyIntegrationCors(NextResponse.next(), origin);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_SaveBOMDetachRouting",
    "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_PreviewSaveBOMDetachRouting",
    "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_PreviewSaveBOMDetachRoutingFromL21",
    "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_SaveMultiBOM_ByBOMId",
    "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_SaveMultiBOM_ByWfxBomId",
    "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_PreviewSaveMultiBOM_ByWfxBomId",
    "/api/purchase-costing/sp_L19_PurchaseCosting/sp_L19_UpdateMaterialConsumptionAndRecalc",
    "/api/style-ic-bc/sp_Style/sp_L15_InternalCosting/sp_L15_UpdateMaterialConsumptionAndRecalc",
  ],
};
