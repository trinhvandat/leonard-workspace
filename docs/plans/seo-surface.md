# PRP — SEO surface (sitemap + robots + RSS)

- **Ngày:** 2026-11-29
- **Scope:** Bề mặt SEO còn thiếu của Phase 1 — `sitemap.xml`, `robots.txt`, RSS feed, cùng prerequisite URL tuyệt đối (`metadataBase` / site URL).
- **Nguồn ràng buộc:** PRD §6 (SEO là ưu tiên #2), skill `nextjs-garden` → "SEO surface": per-page metadata + OpenGraph, `sitemap.xml` + RSS, **cả hai loại đều loại trừ draft**.
- **Branch đề xuất:** `feat/seo-surface` (trunk-based, cắt từ `main`).

---

## 1. Requirements (restate)

Site hiện có đủ 6 route Phase 1 + content layer (Velite) nhưng **không có** sitemap, robots, RSS (chỉ có `favicon.ico`). Cần bổ sung để công cụ tìm kiếm & reader index được, phục vụ ưu tiên #2 ("SEO tốt để người học tìm thấy").

Ba đầu ra, **tất cả static (SSG), tất cả loại trừ draft**, tất cả dùng URL tuyệt đối:

1. `sitemap.xml` — liệt kê mọi trang public: `/`, `/notes`, `/topics`, `/about`, từng `/notes/[slug]` public, từng `/topics/[tag]`.
2. `robots.txt` — allow all, trỏ tới sitemap.
3. RSS feed (`/rss.xml`) — các note public, mới nhất trước.

Prerequisite: **một nguồn site URL duy nhất** + `metadataBase` ở root layout (hiện chưa có → OG/canonical/absolute URL đều chưa đúng).

### Non-goals (plan này)
- Không thêm per-page OpenGraph kiểu `article` cho từng note (ghi nhận là follow-up — xem §7).
- Không thêm field `summary`/`description` vào frontmatter (quyết định: derive excerpt từ body — xem §4, Quyết định A).
- Không đụng backend/DB (giữ Phase-2 seam).

---

## 2. Hiện trạng (đã verify trong repo)

- **Content API** (`src/content/index.ts`): `getPublicNotes()` (đã loại draft), `topicCounts()` → có sẵn đúng dữ liệu cần. Note có `slug`, `title`, `planted`, `tended`; **không có** field excerpt/description.
- **Site URL:** không tồn tại (`grep` metadataBase/SITE_URL/openGraph = rỗng). Không có `.env`, không có `src/lib`.
- **Deps:** chỉ `next/react/react-dom` (runtime). Chưa có thư viện RSS.
- **Scripts:** `verify` = content + design-lint + lint + typecheck + test:coverage + guard + build. Test = vitest.
- **Content hiện tại:** 0 note `.mdx` → mọi output phải xử lý rỗng gọn gàng (sitemap chỉ có trang tĩnh, feed rỗng hợp lệ).

---

## 3. Approaches (đã cân nhắc)

**(A) Next.js metadata routes + Route Handler cho RSS — CHỌN.**
`app/sitemap.ts` (`MetadataRoute.Sitemap`), `app/robots.ts` (`MetadataRoute.Robots`) là API chuẩn, tự static. RSS không có helper native → Route Handler `app/rss.xml/route.ts` trả `application/xml` với `export const dynamic = "force-static"`. Logic chọn/sắp xếp entry tách ra hàm thuần, test được.
*Trade-off:* RSS phải tự lắp (chọn thư viện hoặc tự serialize) — xem Quyết định B.

**(B) Tự serialize toàn bộ XML bằng tay (kể cả sitemap/robots).**
Loại: bỏ qua API chuẩn của App Router, dễ sai escaping/format ngày RFC-822, khó bảo trì.

**(C) Thư viện SEO tổng hợp (next-sitemap...).**
Loại: next-sitemap chạy postbuild sinh file tĩnh, lệch với mô hình App Router metadata route; thêm dep nặng cho thứ 3 route đơn giản làm được bằng API sẵn có.

---

## 4. Quyết định cần chốt

**Quyết định A — Mô tả (description) cho mỗi item RSS.** Content model chưa có field excerpt.
- **A1 (đề xuất):** derive excerpt plain-text từ `raw` MDX (strip cú pháp markdown/`[[wiki-link]]`, lấy ~200 ký tự đầu). Không đụng schema, không sửa note nào. Thêm util thuần `excerpt(raw)` có test.
- A2: thêm field `summary` vào frontmatter → cần `content-architect` + sửa schema + test + buộc mọi note khai báo. Nặng hơn, để Phase sau nếu muốn mô tả do tác giả tự viết.

**Quyết định B — Serialize RSS.**
- **B1 (đề xuất):** thêm dep `feed` (nhẹ, battle-tested, lo escaping + ngày RFC-822/Atom). Hợp rule "ưu tiên thư viện đã kiểm chứng". Vì feed build static nên không phát sinh JS client.
- B2: tự serialize RSS 2.0 với hàm escape tự viết + test kỹ. Không thêm dep nhưng gánh rủi ro escaping.

**Quyết định C — Site URL fallback.** Chưa có domain chính thức (PRD: "gắn domain riêng sau").
- **Đề xuất:** `siteUrl()` đọc theo thứ tự: `NEXT_PUBLIC_SITE_URL` → `https://${VERCEL_PROJECT_PRODUCTION_URL}` (Vercel tự cấp) → `http://localhost:3000`. Khi có domain chỉ cần set env, không sửa code. Phase-2 safe.

---

## 5. Kế hoạch triển khai (theo phase, TDD cho logic thuần)

### Phase 0 — Prerequisite: site URL + metadataBase
- `src/lib/site.ts`: export `siteUrl()` theo Quyết định C + helper `absolute(path)`.
- `src/app/layout.tsx`: thêm `metadataBase: new URL(siteUrl())` + `openGraph` mặc định (title/description/siteName/type=website) vào `metadata` gốc. (OG mặc định nằm trong "SEO surface" của skill; article-OG per-note là follow-up §7.)
- Test: `site.test.ts` — thứ tự ưu tiên env, nối path đúng, không double-slash.

### Phase 1 — Hàm thuần SEO (RED → GREEN)
- `src/content/seo.ts`:
  - `sitemapEntries(notes, topics, baseUrl)` → mảng `{ url, lastModified }` cho trang tĩnh + note (lastModified = `tended`) + topic.
  - `feedItems(notes)` → note public, sort theo `tended`/`planted` desc, kèm `excerpt`.
  - `excerpt(raw)` (Quyết định A1).
- `src/content/seo.test.ts` (content-tester): loại draft, thứ tự sort, excerpt strip đúng, xử lý rỗng. Mục tiêu ≥80% trên module này.

### Phase 2 — Route tĩnh
- `src/app/sitemap.ts` → gọi `sitemapEntries(getPublicNotes(), topicCounts(), siteUrl())`.
- `src/app/robots.ts` → allow all + `sitemap: absolute("/sitemap.xml")`.
- `src/app/rss.xml/route.ts` → `dynamic="force-static"`; dựng feed từ `feedItems(getPublicNotes())` (Quyết định B1); trả `Content-Type: application/xml`.

### Phase 3 — Review + verify
- Pass `nextjs-reviewer` (review sau khi code, không tự duyệt).
- `/verify-build` + `npm run verify`.

---

## 6. Validation gates (phải xanh trước khi mở PR)

- [ ] `npm run verify` pass (content + design-lint + lint + typecheck + test:coverage + guard + build).
- [ ] `test:coverage` ≥80% trên `src/content/seo.ts` và `src/lib/site.ts`.
- [ ] `next build` sinh được `/sitemap.xml`, `/robots.txt`, `/rss.xml`; mỗi cái trả XML hợp lệ.
- [ ] **Draft bị loại** khỏi cả sitemap lẫn RSS (thêm 1 note `draft: true` tạm để kiểm, xoá sau — hoặc test qua hàm thuần).
- [ ] Mọi URL là tuyệt đối theo `siteUrl()`; không dead link nội bộ.
- [ ] Output rỗng (0 note) vẫn hợp lệ: sitemap có trang tĩnh, feed rỗng không lỗi.

---

## 7. Follow-up (ngoài scope, ghi nhận)

- Per-note `openGraph` kiểu `article` (publishedTime/modifiedTime) + ảnh OG → tăng chất lượng share; làm riêng.
- Field `summary` do tác giả viết (Quyết định A2) nếu muốn kiểm soát mô tả thay vì auto-excerpt.
- Lighthouse pass (Performance/SEO/A11y) — DoD của skill, chạy trước khi deploy.

---

## 8. Rủi ro

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Sai site URL khi chưa có domain | TB | Env-driven (Quyết định C); set env lúc gắn domain, không sửa code |
| RSS escaping/format ngày sai | TB | Dùng `feed` (B1) thay vì tự viết |
| Thêm dep `feed` | Thấp | Static-only, không vào bundle client; hoặc chọn B2 nếu muốn zero-dep |
| Excerpt lộ cú pháp MDX/wiki-link | Thấp | Strip trong `excerpt()` + test |

**Độ phức tạp tổng: THẤP–TRUNG BÌNH.**
