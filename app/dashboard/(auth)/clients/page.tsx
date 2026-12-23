"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiMessage, readJsonSafe, toastApiFail } from "@/lib/notify-api";
import type { ClientRecord } from "@/types/records";

type ClientForm = {
  name: string;
  email: string;
  companyName: string;
  phone: string;
  description: string;
};

const emptyForm: ClientForm = {
  name: "",
  email: "",
  companyName: "",
  phone: "",
  description: "",
};

type ListResult = {
  data: ClientRecord[];
  total: number;
};

export default function ClientsPage() {
  const [rows, setRows] = useState<ClientRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ClientForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (name = "") => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ limit: "50", page: "1" });
      if (name) query.set("name", name);
      const response = await fetch(`/api/clients?${query.toString()}`);
      const body = await readJsonSafe(response);
      if (!response.ok) {
        toastApiFail(apiMessage(body, "Không tải được danh sách khách hàng"));
        setRows([]);
        setTotal(0);
        return;
      }
      const result = body.result as ListResult;
      setRows(result.data || []);
      setTotal(result.total || 0);
    } catch {
      toastApiFail("Không tải được danh sách khách hàng");
      setRows([]);
      setTotal(0);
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
      const response = await fetch(editingId ? `/api/clients/${editingId}` : "/api/clients", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await readJsonSafe(response);
      if (!response.ok) {
        toastApiFail(apiMessage(body, "Không lưu được"));
        return;
      }
      toast.success(apiMessage(body, "Đã lưu"));
      setForm(emptyForm);
      setEditingId(null);
      await load(search);
    } catch {
      toastApiFail("Không lưu được");
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!window.confirm("Xóa khách hàng này?")) return;
    try {
      const response = await fetch(`/api/clients/${id}`, { method: "DELETE" });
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
        <h1 className="text-2xl font-semibold">Clients</h1>
        <p className="text-sm text-muted-foreground">{total} khách hàng</p>
      </div>

      <form onSubmit={onSubmit} className="grid gap-3 rounded-lg border p-4 md:grid-cols-2">
        <Input placeholder="Tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <Input placeholder="Công ty" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
        <Input placeholder="Số điện thoại (10 số, bắt đầu bằng 0)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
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

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="p-2">Tên</th>
              <th className="p-2">Email</th>
              <th className="p-2">Công ty</th>
              <th className="p-2">Điện thoại</th>
              <th className="p-2">Mô tả</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t">
                <td className="p-2">{row.name}</td>
                <td className="p-2">{row.email}</td>
                <td className="p-2">{row.companyName}</td>
                <td className="p-2">{row.phone}</td>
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
                          email: row.email,
                          companyName: row.companyName,
                          phone: row.phone,
                          description: row.description,
                        });
                      }}
                    >
                      Chỉnh sửa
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
                  {loading ? "Đang tải..." : "Chưa có khách hàng"}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
