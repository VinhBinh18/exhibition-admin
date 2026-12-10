"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ExhibitionEventRecord } from "@/types/records";

type EventForm = {
  name: string;
  location: string;
  fromDate: string;
  toDate: string;
  description: string;
};

const emptyForm: EventForm = {
  name: "",
  location: "",
  fromDate: "",
  toDate: "",
  description: "",
};

type ListResult = {
  data: ExhibitionEventRecord[];
  total: number;
};

export default function EventsPage() {
  const [rows, setRows] = useState<ExhibitionEventRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(editingId ? `/api/events/${editingId}` : "/api/events", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await response.json();
      setMessage(body.message || (response.ok ? "Đã lưu" : "Không lưu được"));
      if (!response.ok) return;
      setForm(emptyForm);
      setEditingId(null);
      await load(search);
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
        <div className="flex gap-2 md:col-span-2">
          <Button type="submit" disabled={loading} className="bg-[#08356c] text-white hover:bg-[#07233b]">
            {editingId ? "Cập nhật" : "Tạo mới"}
          </Button>
          {editingId ? (
            <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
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
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="p-2">Tên</th>
              <th className="p-2">Địa điểm</th>
              <th className="p-2">Từ ngày</th>
              <th className="p-2">Đến ngày</th>
              <th className="p-2">Mô tả</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t">
                <td className="p-2">{row.name}</td>
                <td className="p-2">{row.location}</td>
                <td className="p-2">{row.fromDate}</td>
                <td className="p-2">{row.toDate}</td>
                <td className="p-2">{row.description}</td>
                <td className="p-2">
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
                        });
                      }}
                    >
                      Sửa
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={() => void onDelete(row.id)}>
                      Xóa
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td className="p-4 text-muted-foreground" colSpan={6}>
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
