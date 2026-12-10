import { NextResponse } from "next/server";
import { callStoredProcedure } from "@/app/lib/db/db";


export async function POST(request: Request) {
  const json = await request.json();
  try {
    const result = await callStoredProcedure("DeleteL02_TblClassDetail", [{
      name: "Id",
      value: json.Id
    }]);

    return NextResponse.json({
      status: "success",
      message: "Stored procedure called successfully",
      data: result
    });
  } catch (error) {
    console.error("Failed to call stored procedure:", error);
    return NextResponse.json({
      status: "error",
      message: "Failed to call stored procedure",
      error: error instanceof Error ? error.message : "Unknown error",
      details: {
        timestamp: new Date().toISOString()
      }
    }, { status: 500 });
  }
} 