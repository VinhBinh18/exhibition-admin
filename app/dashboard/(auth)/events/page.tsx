"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiMessage, readJsonSafe, toastApiFail } from "@/lib/notify-api";
import type { ExhibitionEventRecord } from "@/types/records";

const ACCEPT = "image/jpeg,image/png,image/webp";
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

const eventSchema = z
  .object({
    name: z.string().trim().min(1, "Cần nhập tên sự kiện"),
    location: z.string().trim().min(1, "Cần nhập địa điểm"),
    fromDate: z.string().min(1, "Cần chọn từ ngày"),
    toDate: z.string().min(1, "Cần chọn đến ngày"),
    description: z.string().trim().min(1, "Cần nhập mô tả"),
    image1Path: z.string(),
    image2Path: z.string(),
  })
  .refine((data) => !data.fromDate || !data.toDate || data.toDate >= data.fromDate, {
    message: "Đến ngày phải bằng hoặc sau từ ngày",
    path: ["toDate"],
  });

type EventForm = z.infer<typeof eventSchema>;

const emptyForm: EventForm = {
  name: "",
  location: "",
  fromDate: "",
  toDate: "",
  description: "",
  image1Path: "",
  image2Path: "",
};

type ListResult = {
  data: ExhibitionEventRecord[];
  total: number;
};

const fileError = (file: File, label: string) => {
  if (!ALLOWED_TYPES.has(file.type)) {
    return `${label} chỉ nhận JPEG, PNG hoặc WebP`;
  }
  if (file.size > MAX_BYTES) {
    return `${label} tối đa 5MB`;
  }
  return "";
};

const uploadEventImage = async (file: File, slot: "1" | "2") => {
  const body = new FormData();
  body.append("file", file);
  body.append("slot", slot);
  const response = await fetch("/api/uploads", { method: "POST", body });
  const json = await readJsonSafe(response);
  if (!response.ok) {
    throw new Error(apiMessage(json, "Upload ảnh thất bại"));
  }
  return String(json.result?.path || "");
};

export default function EventsPage() {
  const [rows, setRows] = useState<ExhibitionEventRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [image1File, setImage1File] = useState<File | null>(null);
  const [image2File, setImage2File] = useState<File | null>(null);
  const [image1Preview, setImage1Preview] = useState("");
  const [image2Preview, setImage2Preview] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const image1InputRef = useRef<HTMLInputElement>(null);
  const image2InputRef = useRef<HTMLInputElement>(null);

  const form = useForm<EventForm>({
    resolver: zodResolver(eventSchema),
    defaultValues: emptyForm,
  });

  const resetImages = () => {
    setImage1File(null);
    setImage2File(null);
    setImage1Preview("");
    setImage2Preview("");
    if (image1InputRef.current) image1InputRef.current.value = "";
    if (image2InputRef.current) image2InputRef.current.value = "";
  };

  const resetEditor = () => {
    form.reset(emptyForm);
    resetImages();
    setEditingId(null);
    setSubmitError("");
  };

  const load = useCallback(async (name = "") => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ limit: "50", page: "1" });
      if (name) query.set("name", name);
      const response = await fetch(`/api/events?${query.toString()}`);
      const body = await readJsonSafe(response);
      if (!response.ok) {
        toastApiFail(apiMessage(body, "Không tải được danh sách sự kiện"));
        setRows([]);
        setTotal(0);
        return;
      }
      const result = body.result as ListResult;
      setRows(result.data || []);
      setTotal(result.total || 0);
    } catch {
      toastApiFail("Không tải được danh sách sự kiện");
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!image1File) return;
    const url = URL.createObjectURL(image1File);
    setImage1Preview(url);
    return () => URL.revokeObjectURL(url);
  }, [image1File]);

  useEffect(() => {
    if (!image2File) return;
    const url = URL.createObjectURL(image2File);
    setImage2Preview(url);
    return () => URL.revokeObjectURL(url);
  }, [image2File]);

  const onInvalid = () => {
    setSubmitError("Vui lòng kiểm tra các trường còn thiếu hoặc chưa hợp lệ");
  };

  const onSubmit = async (values: EventForm) => {
    setSubmitError("");
    form.clearErrors(["image1Path", "image2Path"]);

    const image1Issue = image1File ? fileError(image1File, "Hình 1") : "";
    const image2Issue = image2File ? fileError(image2File, "Hình 2") : "";
    if (image1Issue) form.setError("image1Path", { message: image1Issue });
    if (image2Issue) form.setError("image2Path", { message: image2Issue });
    if (image1Issue || image2Issue) {
      setSubmitError("Vui lòng kiểm tra các trường còn thiếu hoặc chưa hợp lệ");
      return;
    }

    setSaving(true);
    try {
      const image1Path = image1File
        ? await uploadEventImage(image1File, "1")
        : values.image1Path;
      const image2Path = image2File
        ? await uploadEventImage(image2File, "2")
        : values.image2Path;

      const response = await fetch(editingId ? `/api/events/${editingId}` : "/api/events", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          location: values.location,
          fromDate: values.fromDate,
          toDate: values.toDate,
          description: values.description,
          image1Path,
          image2Path,
        }),
      });
      const body = await readJsonSafe(response);
      if (!response.ok) {
        toastApiFail(apiMessage(body, "Không lưu được"));
        return;
      }
      toast.success(apiMessage(body, "Đã lưu"));
      resetEditor();
      await load(search);
    } catch (error) {
      toastApiFail(error instanceof Error ? error.message : "Không lưu được");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!window.confirm("Xóa sự kiện này?")) return;
    try {
      const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
      const body = await readJsonSafe(response);
      if (!response.ok) {
        toastApiFail(apiMessage(body, "Không xóa được"));
        return;
      }
      toast.success(apiMessage(body, "Đã xóa"));
      await load(search);
    } catch {
      toastApiFail("Không xóa được");
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div>
        <h1 className="text-2xl font-semibold">Events</h1>
        <p className="text-sm text-muted-foreground">{total} sự kiện</p>
      </div>

      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          className="grid gap-3 rounded-lg border p-4 md:grid-cols-2"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Tên sự kiện" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Địa điểm" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="fromDate"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="toDate"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormControl>
                  <Textarea placeholder="Mô tả" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="image1Path"
            render={() => (
              <FormItem>
                <FormLabel>Hình 1</FormLabel>
                <FormControl>
                  <Input
                    ref={image1InputRef}
                    type="file"
                    accept={ACCEPT}
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setImage1File(file);
                      form.clearErrors("image1Path");
                      if (!file && !form.getValues("image1Path")) {
                        setImage1Preview("");
                      }
                    }}
                  />
                </FormControl>
                {image1Preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image1Preview} alt="Hình 1" className="h-28 w-full rounded-md border object-cover" />
                ) : null}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="image2Path"
            render={() => (
              <FormItem>
                <FormLabel>Hình 2</FormLabel>
                <FormControl>
                  <Input
                    ref={image2InputRef}
                    type="file"
                    accept={ACCEPT}
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setImage2File(file);
                      form.clearErrors("image2Path");
                      if (!file && !form.getValues("image2Path")) {
                        setImage2Preview("");
                      }
                    }}
                  />
                </FormControl>
                {image2Preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image2Preview} alt="Hình 2" className="h-28 w-full rounded-md border object-cover" />
                ) : null}
                <FormMessage />
              </FormItem>
            )}
          />

          {submitError ? (
            <p className="text-sm text-destructive md:col-span-2">{submitError}</p>
          ) : null}

          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={saving} className="bg-[#08356c] text-white hover:bg-[#07233b]">
              {saving ? <Loader2 className="animate-spin" /> : null}
              {editingId ? "Cập nhật" : "Tạo mới"}
            </Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={resetEditor} disabled={saving}>
                Hủy
              </Button>
            ) : null}
          </div>
        </form>
      </Form>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void load(search);
        }}
      >
        <Input placeholder="Tìm theo tên" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Button type="submit" variant="outline">Tìm</Button>
      </form>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="border border-border p-2 whitespace-nowrap">Tính năng</th>
              <th className="border border-border p-2">Tên</th>
              <th className="border border-border p-2">Địa điểm</th>
              <th className="border border-border p-2 whitespace-nowrap">Từ ngày</th>
              <th className="border border-border p-2 whitespace-nowrap">Đến ngày</th>
              <th className="border border-border p-2 w-[180px] max-w-[180px]">Mô tả</th>
              <th className="border border-border p-2 min-w-[280px]">Hình</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="border border-border p-2">
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(row.id);
                        form.reset({
                          name: row.name,
                          location: row.location,
                          fromDate: row.fromDate.slice(0, 10),
                          toDate: row.toDate.slice(0, 10),
                          description: row.description,
                          image1Path: row.image1Path || "",
                          image2Path: row.image2Path || "",
                        });
                        setImage1File(null);
                        setImage2File(null);
                        setImage1Preview(row.image1Url || "");
                        setImage2Preview(row.image2Url || "");
                        if (image1InputRef.current) image1InputRef.current.value = "";
                        if (image2InputRef.current) image2InputRef.current.value = "";
                        setSubmitError("");
                      }}
                    >
                      Chỉnh sửa
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={() => void onDelete(row.id)}>
                      Xóa
                    </Button>
                  </div>
                </td>
                <td className="border border-border p-2">{row.name}</td>
                <td className="border border-border p-2">{row.location}</td>
                <td className="border border-border p-2 whitespace-nowrap">{row.fromDate}</td>
                <td className="border border-border p-2 whitespace-nowrap">{row.toDate}</td>
                <td className="border border-border p-2 w-[180px] max-w-[180px]">
                  <p className="line-clamp-3 text-xs leading-5">{row.description}</p>
                </td>
                <td className="border border-border p-2 min-w-[280px]">
                  <div className="flex gap-2">
                    {row.image1Url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={row.image1Url} alt={`${row.name} 1`} className="h-20 w-32 rounded border object-cover" />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                    {row.image2Url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={row.image2Url} alt={`${row.name} 2`} className="h-20 w-32 rounded border object-cover" />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td className="border border-border p-4 text-muted-foreground" colSpan={7}>
                  {loading ? "Đang tải..." : "Chưa có sự kiện"}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
