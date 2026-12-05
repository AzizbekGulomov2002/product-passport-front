# Frontend tahlil (presentation uchun)

Bu hujjat — loyihani og‘zaki tushuntirish uchun. Har bir fayl nima qiladi, oqim qanday ishlaydi.

---

## 1. Loyiha nima?

Bu **Digital Product Passport** uchun oddiy React frontend.

- Backend allaqachon bor (Django, `http://localhost:8000/api`).
- Frontend faqat UI + API chaqiriqlari.
- TypeScript yo‘q, UI kit yo‘q, Redux yo‘q.
- Faqat: Vite + React + React Router + Axios + qrcode.react.

Asosiy g‘oya:

1. Tashkilot yaratiladi yoki login qilinadi.
2. JWT token `localStorage` ga saqlanadi.
3. Admin/editor mahsulotlar bilan ishlaydi.
4. Admin publish qiladi → public passport URL + QR chiqadi.
5. Kimdir passport ochsa → mahsulot ko‘rinadi + 1 marta scan yoziladi.

---

## 2. Papka tuzilishi

```text
src/
  api.js              → barcha API so‘rovlar uchun axios
  App.jsx             → routing, auth, nav
  main.jsx            → React ni DOM ga ulash
  styles.css          → oddiy qora-oq CSS
  pages/
    Onboard.jsx       → tashkilot yaratish
    Login.jsx         → login
    Dashboard.jsx     → analytics raqamlari
    Users.jsx         → foydalanuvchilar (faqat admin)
    Products.jsx      → mahsulotlar ro‘yxati
    ProductForm.jsx   → yangi mahsulot
    ProductDetail.jsx → tahrirlash, material, cert, doc, publish, QR
    Passport.jsx      → public passport sahifa
```

Boshqa muhim fayllar:

- `.env` / `.env.example` → `REACT_API_BASE_URL`
- `.github/workflows/ci.yml` → GitHub da `npm ci` + `npm run build`
- `samples/` → README dagi screenshotlar
- `vite.config.js` → Vite + React plugin

---

## 3. Ishga tushirish oqimi

1. Backend ishlashi kerak (`:8000`).
2. `.env` da:

```env
REACT_API_BASE_URL=http://localhost:8000/api
```

3. `npm install` → paketlar.
4. `npm run dev` → Vite lokal server (`:5173`).
5. Brauzer `main.jsx` ni ochadi → `App.jsx` → kerakli page.

---

## 4. `main.jsx` — kirish nuqtasi

```jsx
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
```

- `root` — `index.html` dagi div.
- `BrowserRouter` — URL bo‘yicha sahifa almashtirish (`/login`, `/products/...`).
- `styles.css` shu yerda import qilinadi.

---

## 5. `api.js` — bitta axios instance

```js
const api = axios.create({
  baseURL: import.meta.env.REACT_API_BASE_URL,
});
```

Har bir so‘rov oldidan interceptor ishlaydi:

- `localStorage` dan `access` token olinadi.
- Bo‘lsa: `Authorization: Bearer <token>` qo‘yiladi.
- Bo‘lmasa: token yuborilmaydi (login/onboard/passport uchun).

Nima uchun kerak?

- Har page da tokenni qo‘lda yozmaslik.
- Private endpointlar (dashboard, products, users) avtomatik auth bo‘ladi.

---

## 6. `App.jsx` — markaziy boshqaruv

### 6.1 State

- `user` — hozirgi foydalanuvchi (`/auth/me/` dan).
- `loading` — birinchi tekshiruv tugaguncha.

### 6.2 Ilova ochilganda

`useEffect` → `loadUser()`:

1. Token bormi?
2. Yo‘q → `user = null`, login kerak.
3. Bor → `GET /auth/me/`.
4. Muvaffaqiyat → `user` saqlanadi (`email`, `role`: `admin` yoki `editor`).
5. Xato → token o‘chiriladi.

### 6.3 Login / Onboard dan keyin

`handleAuth(access)`:

1. Token ni `localStorage` ga yozadi.
2. `GET /auth/me/` chaqiradi.
3. Dashboard ga yo‘naltiradi.

### 6.4 Logout

Token o‘chiriladi, `user = null`, `/login` ga ketadi.

### 6.5 `PrivateRoute`

Himoya qoidalari:

1. Token yo‘q → `/login`.
2. User hali yuklanmagan → `Loading...`.
3. `adminOnly` va role `admin` emas → `/dashboard`.
4. Aks holda children (sahifa) ko‘rsatiladi.

### 6.6 Nav

Faqat `user` borida ko‘rinadi:

- Dashboard, Products — hammaga.
- Users — faqat admin.
- Email + role + Logout.

### 6.7 Routes

| Path | Kim | Component |
|------|-----|-----------|
| `/onboard` | public | Onboard |
| `/login` | public | Login |
| `/passport/:publicId` | public | Passport |
| `/dashboard` | auth | Dashboard |
| `/users` | admin | Users |
| `/products` | auth | Products |
| `/products/new` | auth | ProductForm |
| `/products/:id` | auth | ProductDetail |
| `/` | — | dashboard yoki login |

---

## 7. Auth sahifalari

### `Onboard.jsx`

Form:

- `organization_name`
- `email`
- `password`

`POST /organizations/`

Javobda `access` keladi → `onAuth(access)`.

Bu birinchi adminni yaratadi.

### `Login.jsx`

Form:

- `email`
- `password`

`POST /auth/login/`

Javobda `access` → `onAuth(access)`.

---

## 8. `Dashboard.jsx`

`GET /analytics/`

Ko‘rsatiladi:

- `total_products`
- `published_count`
- `unpublished_count`
- `total_scans`

Bu oddiy raqamlar. Chart yo‘q.

---

## 9. `Users.jsx` (faqat admin)

- `GET /users/` — ro‘yxat.
- `POST /users/` — yangi user (`email`, `password`, `role`).

Role: `admin` yoki `editor`.

Frontendda editor bu sahifani ko‘rmaydi. Agar API ni to‘g‘ridan chaqirsa ham backend `403` qaytaradi.

---

## 10. Products oqimi

### `Products.jsx`

`GET /products/` → jadval.

Har qator → `/products/:id` link.

Tugma → `/products/new`.

### `ProductForm.jsx`

`POST /products/`:

- name, description, sku
- recycled_content, recyclability, energy_info

Yaratilgach → `/products/:id` ga o‘tadi.

### `ProductDetail.jsx` (eng muhim sahifa)

Sahifa ochilganda: `GET /products/:id/`

#### A) Mahsulotni saqlash

`PATCH /products/:id/` — form maydonlari.

#### B) Ready qilish

`PATCH /products/:id/` + `{ status: "ready" }`

Publish qilishdan oldin status `ready` bo‘lishi kerak.

#### C) Publish (faqat admin)

`POST /products/:id/publish/`

Natija:

- status = `published`
- `public_id` chiqadi
- passport URL: `/passport/{public_id}`
- QR shu to‘liq frontend URL uchun (`qrcode.react`)

Editorda Publish tugmasi yo‘q.

#### D) Materials

- ro‘yxat product ichida keladi
- qo‘shish: `POST /products/:id/materials/`
  - name, quantity, description

#### E) Certifications

- `POST /products/:id/certifications/`
  - name, issuer, identifier
  - optional: valid_from, valid_to

#### F) Documents

Multipart:

`POST /products/:id/documents/`

- `file`
- `file_type` = `file` yoki `image`

`FormData` ishlatiladi (JSON emas).

---

## 11. `Passport.jsx` (public)

Auth yo‘q. Bu yerda `api` emas, oddiy `axios` + `baseURL` ishlatiladi (token kerak emas).

URL: `/passport/:publicId`

Ochilganda:

1. `GET /passport/{public_id}/` — mahsulot
2. `POST /passport/{public_id}/scan/` — bitta scan (user_agent bilan)

Ko‘rsatiladi:

- product (name, sku, description)
- sustainability (recycled_content, recyclability, energy_info)
- materials
- certifications
- documents

Faqat `published` mahsulot ochiladi. Aks holda backend 404.

---

## 12. Rollar qisqa

| Amal | admin | editor |
|------|-------|--------|
| Login / onboard | ha | ha |
| Dashboard | ha | ha |
| Products CRUD | ha | ha |
| Users | ha | yo‘q |
| Publish | ha | yo‘q |
| Public passport | ha (hamma) | ha (hamma) |

---

## 13. API xarita (frontend chaqiradiganlari)

- `POST /organizations/`
- `POST /auth/login/`
- `GET /auth/me/`
- `GET/POST /users/`
- `GET/POST /products/`
- `GET/PATCH /products/{id}/`
- `POST /products/{id}/publish/`
- `GET/POST /products/{id}/materials/`
- `GET/POST /products/{id}/certifications/`
- `POST /products/{id}/documents/` (multipart)
- `GET /analytics/`
- `GET /passport/{public_id}/`
- `POST /passport/{public_id}/scan/`

Frontend yangi endpoint ixtiro qilmaydi. Backend shape ga mos.

---

## 14. CSS (`styles.css`)

Oddiy:

- oq fon, qora matn
- form, table, button
- nav pastki chiziq bilan
- `.stats` / `.stat` — dashboard kartochkalari
- `.section` — product detail bo‘limlari

Animatsiya yo‘q. UI kit yo‘q.

---

## 15. CI (GitHub Actions)

Fayl: `.github/workflows/ci.yml`

Push yoki Pull Request bo‘lsa:

1. code checkout
2. Node 20
3. `npm ci`
4. `npm run build`

Bu deploy emas. Faqat build sinovi.

---

## 16. Presentatsiya uchun qisqa nutq

1. “Bu Vite React frontend. Backend alohida.”
2. “Auth JWT. Token localStorage da. Har so‘rovda Bearer.”
3. “Role /auth/me dan. Admin users va publish ko‘radi.”
4. “Product detail da material, cert, document qo‘shiladi.”
5. “Publish dan keyin public_id, passport URL va QR.”
6. “Passport public. Auth yo‘q. Ochilganda bitta scan yoziladi.”
7. “Kod sodda: kam fayl, abstraksiya yo‘q, har qator o‘qiladi.”

---

## 17. Demo tartibi (tavsiya)

1. `/onboard` — org yaratish
2. Dashboard raqamlari
3. Users — editor qo‘shish (ixtiyoriy)
4. Product yaratish
5. Material / certification / document
6. Set ready → Publish
7. QR / passport URL ochish
8. Public passport sahifani ko‘rsatish
