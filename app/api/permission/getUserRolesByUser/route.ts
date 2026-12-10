import { NextResponse } from "next/server";
import { callStoredProcedure } from "@/app/lib/db/db";
import { requireUser } from "@/lib/api/requireUser";


export async function POST(request: Request) {
  const { user, response } = await requireUser();
  if (response) return response;
  const id = user.id ? Number(user.id) : 0;
  const json = await request.json();
  try {
    const result = await callStoredProcedure("getUserRolesByUser", [{
      name: "UserID",
      value: id,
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