import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/app/lib/api-response";
import { uploadEventImage } from "@/lib/supabase/storage";

export const POST = async (req: NextRequest) => {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const slot = String(form.get("slot") || "");

    if (!(file instanceof File) || file.size === 0) {
      return errorResponse({ status: 400, message: "Thiếu file ảnh" });
    }
    if (slot !== "1" && slot !== "2") {
      return errorResponse({
        status: 400,
        message: "Slot ảnh không hợp lệ",
        description: "Mỗi sự kiện dùng slot 1 hoặc 2.",
      });
    }

    const result = await uploadEventImage(file, slot);
    return successResponse({
      status: 201,
      message: "Upload ảnh thành công",
      result,
    });
  } catch (error) {
    return errorResponse({
      status: 400,
      message: error instanceof Error ? error.message : "Upload thất bại",
    });
  }
};
