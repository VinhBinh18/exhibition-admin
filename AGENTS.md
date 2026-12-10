# AGENTS — gtas_costing_fe (runtime)

Repo runtime GTAS Costing (Next.js 15 UI + BFF → SQL SP).

## Đọc trước khi sửa code

1. `../docs/AGENTS.md` — quy tắc, guardrails, runtime vs tooling  
2. `../docs/CODEMAP.md` — keyword → path (bắt buộc)  
3. Chỉ mở file theo hàng CODEMAP đã match  

Không dùng `gtas_costing_be` (Nest) làm API nghiệp vụ.

## Lệnh

```bash
npm run dev
npm run lint
npm run test
```

## Nhắc nhanh

- Entry DB: `app/lib/db/db.ts`  
- Menu: `lib/routes-config.tsx`  
- Công thức tiền / transfer BOM WFX / permission: **human-only** trừ khi ticket cho phép rõ — xem `../docs/AGENTS.md`
