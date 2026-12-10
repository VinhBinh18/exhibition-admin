import { callStoredProcedureWithJson } from "@/app/lib/db/db";
import { requireUser } from "@/lib/api/requireUser";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { user, response } = await requireUser();
  if (response) return response;
  const json = await request.json();

  try {
    const result = await callStoredProcedureWithJson("usp_WFX_UserGroupCatalog_Gets", json, "gets");
    return NextResponse.json({
      status: "success",
      message: "Stored procedure called successfully",
      data: result
    });
  } catch (error) {
    console.error("Failed to call stored procedure:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to call stored procedure",
        error: error instanceof Error ? error.message : "Unknown error",
        details: {
          timestamp: new Date().toISOString()
        }
      },
      { status: 500 }
    );
  }
}