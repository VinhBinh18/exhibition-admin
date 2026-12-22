"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ExhibitionEventRecord } from "@/types/records";

type EventForm = {
  name: string;
  location: string;
  fromDate: string;
  toDate: string;
  description: string;
  image1Path: string;
  image2Path: string;
};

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

const ACCEPT = "image/jpeg,image/png,image/webp";

const uploadEventImage = async (file: File, slot: "1" | "2") => {
  const body = new FormData();
  body.append("file", file);
  body.append("slot", slot);
  const response = await fetch("/api/uploads", { method: "POST", body });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.message || "Upload ảnh thất bại");
  }
  return String(json.result?.path || "");
};

export default function EventsPage() {
  const [rows, setRows] = useState<ExhibitionEventRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [image1File, setImage1File] = useState<File | null>(null);
  const [image2File, setImage2File] = useState<File | null>(null);
  const [image1Preview, setImage1Preview] = useState("");
  const [image2Preview, setImage2Preview] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const resetImages = () => {
    setImage1File(null);
    setImage2File(null);
    setImage1Preview("");
    setImage2Preview("");
  };

  const load = useCallback(async (name = "") => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ limit: "50", page: "1" });
      if (name) query.set("name", name);
      const response = await fetch(`/api/events?${query.toString()}`);
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.message || "Không tải được danh sách sự kiện");
        setRows([]);
        setTotal(0);
        return;
      }
      const result = body.result as ListResult;
      setRows(result.data || []);
      setTotal(result.total || 0);
      setMessage("");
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

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!image1File && !form.image1Path) {
      setMessage("Cần chọn hình 1");
      return;
    }
    if (!image2File && !form.image2Path) {
      setMessage("Cần chọn hình 2");
      return;
    }

    setLoading(true);
    try {
      const image1Path = image1File
        ? await uploadEventImage(image1File, "1")
        : form.image1Path;
      const image2Path = image2File
        ? await uploadEventImage(image2File, "2")
        : form.image2Path;

      const response = await fetch(editingId ? `/api/events/${editingId}` : "/api/events", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          location: form.location,
          fromDate: form.fromDate,
          toDate: form.toDate,
          description: form.description,
          image1Path,
          image2Path,
        }),
      });
      const body = await response.json();
      setMessage(body.message || (response.ok ? "Đã lưu" : "Không lưu được"));
      if (!response.ok) return;
      setForm(emptyForm);
      resetImages();
      setEditingId(null);
      await load(search);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không lưu được");
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!window.confirm("Xóa sự kiện này?")) return;
    const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
    const body = await response.json();
    setMessage(body.message || (response.ok ? "Đã xóa" : "Không xóa được"));
    if (response.ok) await load(search);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div>
        <h1 className="text-2xl font-semibold">Events</h1>
        <p className="text-sm text-muted-foreground">{total} sự kiện</p>
      </div>

      <form onSubmit={onSubmit} className="grid gap-3 rounded-lg border p-4 md:grid-cols-2">
        <Input placeholder="Tên sự kiện" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <Input placeholder="Địa điểm" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
        <Input type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} required />
        <Input type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} required />
        <Textarea className="md:col-span-2" placeholder="Mô tả" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />

        <div className="grid gap-2">
          <Label htmlFor="event-image-1">Hình 1</Label>
          <Input
            id="event-image-1"
            type="file"
            accept={ACCEPT}
            onChange={(e) => setImage1File(e.target.files?.[0] || null)}
          />
          {image1Preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image1Preview} alt="Hình 1" className="h-28 w-full rounded-md border object-cover" />
          ) : null}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="event-image-2">Hình 2</Label>
          <Input
            id="event-image-2"
            type="file"
            accept={ACCEPT}
            onChange={(e) => setImage2File(e.target.files?.[0] || null)}
          />
          {image2Preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image2Preview} alt="Hình 2" className="h-28 w-full rounded-md border object-cover" />
          ) : null}
        </div>

        <div className="flex gap-2 md:col-span-2">
          <Button type="submit" disabled={loading} className="bg-[#08356c] text-white hover:bg-[#07233b]">
            {editingId ? "Cập nhật" : "Tạo mới"}
          </Button>
          {editingId ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
                resetImages();
              }}
            >
              Hủy
            </Button>
          ) : null}
        </div>
      </form>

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

      {message ? <p className="text-sm">{message}</p> : null}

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
                        setForm({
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
