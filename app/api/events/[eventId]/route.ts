import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/app/lib/api-response";
import { supabaseActorId, supabaseAdmin } from "@/lib/supabase/server";
import { dbError, readJson, textOf, toExhibitionEvent } from "@/lib/supabase/http";
import { isOptionalEventImagePath, removeStoragePaths } from "@/lib/supabase/storage";

type Context = { params: Promise<{ eventId: string }> };

const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export const GET = async (_req: NextRequest, { params }: Context) => {
  try {
    const { eventId } = await params;
    const { data, error } = await supabaseAdmin()
      .from("events")
      .select("*")
      .eq("id", eventId)
      .eq("is_deleted", false)
      .maybeSingle();

    if (error) return dbError(error);
    if (!data) {
      return errorResponse({ status: 404, message: "Không tìm thấy sự kiện" });
    }

    return successResponse({
      message: "Lấy sự kiện thành công",
      result: toExhibitionEvent(data),
    });
  } catch (error) {
    return errorResponse({
      message: "Đã có lỗi xảy ra",
      detail: error instanceof Error ? error.message : error,
    });
  }
};

export const PUT = async (req: NextRequest, { params }: Context) => {
  try {
    const { eventId } = await params;
    const body = await readJson(req);
    if (!body) {
      return errorResponse({ status: 400, message: "Body không hợp lệ" });
    }

    const { data: current, error: currentError } = await supabaseAdmin()
      .from("events")
      .select("*")
      .eq("id", eventId)
      .eq("is_deleted", false)
      .maybeSingle();

    if (currentError) return dbError(currentError);
    if (!current) {
      return errorResponse({ status: 404, message: "Không tìm thấy sự kiện" });
    }

    const patch: Record<string, string | null> = {};
    if (body.name !== undefined) patch.name = textOf(body.name);
    if (body.location !== undefined) patch.location = textOf(body.location);
    if (body.description !== undefined) patch.description = textOf(body.description);
    if (body.fromDate !== undefined) patch.from_date = textOf(body.fromDate);
    if (body.toDate !== undefined) patch.to_date = textOf(body.toDate);
    if (body.image1Path !== undefined) {
      const image1Path = textOf(body.image1Path);
      if (!isOptionalEventImagePath(image1Path)) {
        return errorResponse({
          status: 400,
          message: "Đường dẫn hình 1 không hợp lệ",
        });
      }
      patch.image_1_path = image1Path || null;
    }
    if (body.image2Path !== undefined) {
      const image2Path = textOf(body.image2Path);
      if (!isOptionalEventImagePath(image2Path)) {
        return errorResponse({
          status: 400,
          message: "Đường dẫn hình 2 không hợp lệ",
        });
      }
      patch.image_2_path = image2Path || null;
    }
    patch.updated_by = supabaseActorId();

    if (
      (typeof patch.from_date === "string" && patch.from_date && !isDate(patch.from_date)) ||
      (typeof patch.to_date === "string" && patch.to_date && !isDate(patch.to_date))
    ) {
      return errorResponse({
        status: 400,
        message: "Khoảng ngày không hợp lệ",
        description: "Dùng định dạng YYYY-MM-DD.",
      });
    }

    const nextImage1 =
      patch.image_1_path !== undefined
        ? String(patch.image_1_path ?? "")
        : String(current.image_1_path ?? "");
    const nextImage2 =
      patch.image_2_path !== undefined
        ? String(patch.image_2_path ?? "")
        : String(current.image_2_path ?? "");
    if (!isOptionalEventImagePath(nextImage1) || !isOptionalEventImagePath(nextImage2)) {
      return errorResponse({
        status: 400,
        message: "Đường dẫn hình sự kiện không hợp lệ",
        description: "DB lưu path file trên Storage.",
      });
    }
    if (nextImage1 && nextImage2 && nextImage1 === nextImage2) {
      return errorResponse({
        status: 400,
        message: "Hai hình sự kiện phải khác nhau",
      });
    }

    const { data, error } = await supabaseAdmin()
      .from("events")
      .update(patch)
      .eq("id", eventId)
      .eq("is_deleted", false)
      .select("*")
      .maybeSingle();

    if (error) return dbError(error);
    if (!data) {
      return errorResponse({ status: 404, message: "Không tìm thấy sự kiện" });
    }

    const stalePaths = [
      patch.image_1_path !== undefined &&
      String(current.image_1_path || "") !== String(patch.image_1_path || "")
        ? String(current.image_1_path || "")
        : null,
      patch.image_2_path !== undefined &&
      String(current.image_2_path || "") !== String(patch.image_2_path || "")
        ? String(current.image_2_path || "")
        : null,
    ];
    await removeStoragePaths(stalePaths);

    return successResponse({
      message: "Cập nhật sự kiện thành công",
      result: toExhibitionEvent(data),
    });
  } catch (error) {
    return errorResponse({
      message: "Đã có lỗi xảy ra",
      detail: error instanceof Error ? error.message : error,
    });
  }
};

export const DELETE = async (_req: NextRequest, { params }: Context) => {
  try {
    const { eventId } = await params;
    const { data, error } = await supabaseAdmin()
      .from("events")
      .update({ is_deleted: true })
      .eq("id", eventId)
      .eq("is_deleted", false)
      .select("id, image_1_path, image_2_path")
      .maybeSingle();

    if (error) return dbError(error);
    if (!data) {
      return errorResponse({ status: 404, message: "Không tìm thấy sự kiện" });
    }

    await removeStoragePaths([
      data.image_1_path ? String(data.image_1_path) : null,
      data.image_2_path ? String(data.image_2_path) : null,
    ]);

    return successResponse({ message: "Đã xóa sự kiện" });
  } catch (error) {
    return errorResponse({
      message: "Đã có lỗi xảy ra",
      detail: error instanceof Error ? error.message : error,
    });
  }
};
