"use client";

import { useCallback, useEffect, useState } from "react";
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
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiMessage, readJsonSafe, toastApiFail } from "@/lib/notify-api";
import type { ClientRecord } from "@/types/records";

const clientSchema = z.object({
  name: z.string().trim().min(1, "Cần nhập tên khách hàng"),
  email: z.string().trim().min(1, "Cần nhập email").email("Email không hợp lệ"),
  companyName: z.string().trim().min(1, "Cần nhập tên công ty"),
  phone: z
    .string()
    .trim()
    .min(1, "Cần nhập số điện thoại")
    .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 số và bắt đầu bằng 0"),
  description: z.string().trim().min(1, "Cần nhập mô tả"),
});

type ClientForm = z.infer<typeof clientSchema>;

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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const form = useForm<ClientForm>({
    resolver: zodResolver(clientSchema),
    defaultValues: emptyForm,
  });

  const resetEditor = () => {
    form.reset(emptyForm);
    setEditingId(null);
    setSubmitError("");
  };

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

  const onInvalid = () => {
    setSubmitError("Vui lòng kiểm tra các trường còn thiếu hoặc chưa hợp lệ");
  };

  const onSubmit = async (values: ClientForm) => {
    setSubmitError("");
    setSaving(true);
    try {
      const response = await fetch(editingId ? `/api/clients/${editingId}` : "/api/clients", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = await readJsonSafe(response);
      if (!response.ok) {
        toastApiFail(apiMessage(body, "Không lưu được"));
        return;
      }
      toast.success(apiMessage(body, "Đã lưu"));
      resetEditor();
      await load(search);
    } catch {
      toastApiFail("Không lưu được");
    } finally {
      setSaving(false);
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
                  <Input placeholder="Tên" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Email" type="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="companyName"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Công ty" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Số điện thoại (10 số, bắt đầu bằng 0)" {...field} />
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
              <th className="border border-border p-2">Email</th>
              <th className="border border-border p-2">Công ty</th>
              <th className="border border-border p-2 whitespace-nowrap">Điện thoại</th>
              <th className="border border-border p-2 w-[180px] max-w-[180px]">Mô tả</th>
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
                          email: row.email,
                          companyName: row.companyName,
                          phone: row.phone,
                          description: row.description,
                        });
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
                <td className="border border-border p-2">{row.email}</td>
                <td className="border border-border p-2">{row.companyName}</td>
                <td className="border border-border p-2 whitespace-nowrap">{row.phone}</td>
                <td className="border border-border p-2 w-[180px] max-w-[180px]">
                  <p className="line-clamp-3 text-xs leading-5">{row.description}</p>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td className="border border-border p-4 text-muted-foreground" colSpan={6}>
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
