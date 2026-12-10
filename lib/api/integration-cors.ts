import { NextResponse } from "next/server";

/** Public integration APIs callable from external browser apps. */
export const INTEGRATION_API_PATHS = [
  "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_SaveBOMDetachRouting",
  "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_PreviewSaveBOMDetachRouting",
  "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_PreviewSaveBOMDetachRoutingFromL21",
  "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_SaveMultiBOM_ByBOMId",
  "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_SaveMultiBOM_ByWfxBomId",
  "/api/purchase-costing/sp_L21_BOMPurchase/sp_WFXBOM_PreviewSaveMultiBOM_ByWfxBomId",
  "/api/purchase-costing/sp_L19_PurchaseCosting/sp_L19_UpdateMaterialConsumptionAndRecalc",
  "/api/style-ic-bc/sp_Style/sp_L15_InternalCosting/sp_L15_UpdateMaterialConsumptionAndRecalc",
] as const;

const DEFAULT_ALLOWED_HEADERS = "Content-Type, Authorization, X-Requested-With";
const DEFAULT_ALLOWED_METHODS = "GET, POST, PUT, PATCH, DELETE, OPTIONS";

function parseAllowedOrigins(): string[] | "*" {
  const raw = process.env.INTEGRATION_CORS_ORIGINS?.trim();
  if (!raw || raw === "*") return "*";
  return raw.split(",").map((origin) => origin.trim()).filter(Boolean);
}

function resolveAllowOrigin(originHeader: string | null): string | null {
  const allowed = parseAllowedOrigins();
  if (allowed === "*") return "*";
  if (originHeader && allowed.includes(originHeader)) return originHeader;
  return null;
}

export function isIntegrationApiPath(pathname: string): boolean {
  return (INTEGRATION_API_PATHS as readonly string[]).includes(pathname);
}

export function integrationCorsHeaders(originHeader: string | null): HeadersInit {
  const allowOrigin = resolveAllowOrigin(originHeader);
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": DEFAULT_ALLOWED_METHODS,
    "Access-Control-Allow-Headers": DEFAULT_ALLOWED_HEADERS,
    "Access-Control-Max-Age": "86400",
  };

  if (allowOrigin) {
    headers["Access-Control-Allow-Origin"] = allowOrigin;
    if (allowOrigin !== "*") {
      headers.Vary = "Origin";
    }
  }

  return headers;
}

export function applyIntegrationCors(
  response: NextResponse,
  originHeader: string | null
): NextResponse {
  const headers = integrationCorsHeaders(originHeader);
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

export function integrationPreflightResponse(originHeader: string | null): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: integrationCorsHeaders(originHeader),
  });
}

export function integrationJsonResponse(
  body: unknown,
  originHeader: string | null,
  init?: ResponseInit
): NextResponse {
  return applyIntegrationCors(NextResponse.json(body, init), originHeader);
}
