# Frontend ANALYSE — high level dan low level gacha

Bu fayl presentation va o‘zing yozib chiqish uchun.
Maqsad: har bir qatorda nima bo‘layotganini tushunish.

---

# 0. 30 soniyalik umumiy gap (memorize qil)

“Bu Digital Product Passport uchun oddiy React frontend.
Backend Django API. Frontend faqat UI va HTTP so‘rovlar.
UI kit yo‘q: Ant Design / Bootstrap / MUI ishlatilmagan.
Oddiy HTML + bitta `styles.css` (qora-oq).
Auth JWT: token `localStorage` da.
Admin publish qiladi, editor mahsulot bilan ishlaydi, public passport ochiq.”

---

# 1. HIGH LEVEL — stack va qarorlar

## 1.1 Nima ishlatilgan

| Narsa | Tanlov | Nima uchun |
|-------|--------|------------|
| Framework | React 19 | UI componentlar |
| Bundler | Vite | tez dev server + build |
| Til | JavaScript (TS yo‘q) | soddalik |
| Routing | react-router-dom | URL bo‘yicha sahifalar |
| HTTP | axios | API chaqiriqlar |
| QR | qrcode.react | publish dan keyin QR |
| State | faqat `useState` / `useEffect` | Redux/Zustand/React Query yo‘q |
| UI | **plain CSS** | template/kit yo‘q |

## 1.2 UI haqida aniq javob

Savol: “Qaysi template / UI library?”

Javob:
- **Hech qanday UI kit yo‘q.**
- Ant Design yo‘q, Bootstrap yo‘q, Chakra yo‘q, MUI yo‘q.
- Faqat native HTML: `form`, `input`, `table`, `button`.
- Ko‘rinish: bitta fayl `src/styles.css` — qora matn, oq fon, oddiy border.

## 1.3 Arxitektura (1 rasm miyada)

```text
Brauzer
  → index.html (#root)
    → main.jsx (React + BrowserRouter)
      → App.jsx (auth + routes + nav)
        → pages/* (har bir sahifa)
          → api.js (axios + Bearer token)
            → Backend API (VITE_API_BASE_URL)
```

## 1.4 Biznes oqim

1. `/onboard` yoki `/login` → JWT `access` olinadi → `localStorage`
2. `GET /auth/me/` → role: `admin` | `editor`
3. Dashboard analytics
4. Product yaratish → material/cert/document
5. Status `ready` → admin `publish`
6. `public_id` chiqadi → `/passport/{public_id}` + QR
7. Public ochganda → passport ko‘rinadi + 1 marta `scan`

## 1.5 Rollar

| | admin | editor |
|--|-------|--------|
| Products | ha | ha |
| Users sahifa | ha | yo‘q |
| Publish tugma | ha | yo‘q |
| Public passport | ha | ha |

---

# 2. MID LEVEL — papka va fayllar vazifasi

```text
index.html                 HTML shell, #root
vite.config.js             Vite + React plugin
package.json               dependencies + scripts
.env                       VITE_API_BASE_URL=...
.github/workflows/ci.yml   push/PR da npm ci + build

src/
  main.jsx                 React ni DOM ga ulash
  App.jsx                  routing, auth, PrivateRoute, nav
  api.js                   axios instance + Bearer interceptor
  styles.css               barcha UI stillar
  pages/
    Onboard.jsx            org yaratish
    Login.jsx              login
    Dashboard.jsx          analytics raqamlari
    Users.jsx              user list/create (admin)
    Products.jsx           product list
    ProductForm.jsx        yangi product
    ProductDetail.jsx      edit + nested + publish + QR
    Passport.jsx           public passport + scan
```

Har page bir pattern:
1. state (`useState`)
2. kerak bo‘lsa load (`useEffect` + API)
3. form submit → API
4. JSX return (HTML)

---

# 3. LOW LEVEL — muhim React tushunchalar (oldingi bilim)

Shu loyihada takrorlanadigan narsalar:

### `useState`
Component ichida o‘zgaruvchi saqlash.
O‘zgarsa React UI ni qayta chizadi.

```js
const [email, setEmail] = useState("");
```

- `email` — hozirgi qiymat
- `setEmail` — yangilash funksiyasi

### Controlled input
Input qiymati React state dan keladi:

```jsx
<input value={email} onChange={(e) => setEmail(e.target.value)} />
```

### `useEffect`
Sahifa ochilganda (yoki dependency o‘zgaganda) side-effect:

```js
useEffect(() => {
  // API chaqirish
}, []); // [] = faqat bir marta mount da
```

### `async/await` + `try/catch/finally`
API chaqiriq:
- `try` — muvaffaqiyat
- `catch` — xato
- `finally` — loading ni o‘chirish (har doim)

### `e.preventDefault()`
Form submit da sahifa reload bo‘lmasin.

### `localStorage`
Brauzerda token saqlash (refresh qilinsa ham qoladi).

### Env (Vite)
Faqat `VITE_` bilan boshlanadigan env kodga kiradi:

```js
import.meta.env.VITE_API_BASE_URL
```

Build vaqtida qiymat JS ichiga yoziladi. Shuning uchun serverda `.env` o‘zgarsa → qayta `npm run build` kerak.

---

# 4. LOW LEVEL — har bir fayl qatorma-qator

Quyida “nima uchun shu qator” formatida.

---

## 4.1 `index.html`

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

- `#root` — React shu div ichiga chizadi.
- `main.jsx` — kirish nuqtasi.

Boshqa HTML template yo‘q. Butun UI React JSX.

---

## 4.2 `vite.config.js`

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
});
```

- Vite ga “bu React loyiha” deb aytadi.
- JSX ni compile qilish shu plugin orqali.

---

## 4.3 `src/main.jsx` — start

```js
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
```

Qatorma-qator:

1. `createRoot` — React 18+ usuli, root yaratadi.
2. `BrowserRouter` — URL (`/login`, `/products/1`) ni React ga bog‘laydi.
3. `App` — asosiy component.
4. `styles.css` import — global CSS yuklanadi.
5. `render(...)` — DOM ga joylaydi.

---

## 4.4 `src/api.js` — barcha private API

```js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### Nima qiladi?

1. `axios.create` — bitta sozlangan client.
2. `baseURL` — masalan `http://164.90.212.252:8001/api`
   - shuning uchun `api.post("/organizations/")` → to‘liq URL:
     `http://164.90.212.252:8001/api/organizations/`
3. **interceptor** — har so‘rov oldidan ishlaydi:
   - token bor → header ga `Authorization: Bearer ...`
   - token yo‘q → header qo‘yilmaydi
4. `export default api` — page lar `import api from "../api"` qiladi.

### Presentatsiya gap

“Bitta joyda token qo‘shaman. Har page da Bearer yozmayman.”

### Xato eslatma

Agar `baseURL` `undefined` bo‘lsa (noto‘g‘ri env nomi), axios relative URL yuboradi → frontend portiga ketadi (3001). Shuning uchun faqat `VITE_API_BASE_URL` ishlatiladi.

---

## 4.5 `src/App.jsx` — markaz

Bu fayl 3 ish qiladi:
1. User ni yuklash
2. Route himoya
3. Nav + Routes

### A) Importlar

```js
import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import api from "./api";
// pages...
```

- `Link` — SPA ichida navigatsiya (full reload yo‘q)
- `Navigate` — redirect
- `Routes/Route` — path → component
- `useNavigate` — JS dan yo‘naltirish

### B) `PrivateRoute`

```js
function PrivateRoute({ user, children, adminOnly }) {
  const token = localStorage.getItem("access");
  if (!token) return <Navigate to="/login" replace />;
  if (!user) return <p>Loading...</p>;
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
```

Mantiq:

1. Token yo‘q → login
2. Token bor, lekin `user` hali kelmagan → Loading
3. `adminOnly` va role admin emas → dashboard
4. Aks holda children (sahifa) chiqadi

`replace` — history da orqaga bosganda yopiq sahifaga qaytmasin.

### C) State

```js
const [user, setUser] = useState(null);
const [loading, setLoading] = useState(true);
```

- `user` — `/auth/me/` javobi
- `loading` — birinchi tekshiruv tugaguncha butun app “Loading”

### D) `loadUser`

```js
function loadUser() {
  const token = localStorage.getItem("access");
  if (!token) {
    setUser(null);
    setLoading(false);
    return;
  }
  setLoading(true);
  api.get("/auth/me/")
    .then((res) => setUser(res.data))
    .catch(() => {
      localStorage.removeItem("access");
      setUser(null);
    })
    .finally(() => setLoading(false));
}
```

- Token yo‘q → darhol chiq
- Token bor → kimligini backend dan so‘ra
- Token yaroqsiz → o‘chir

### E) `useEffect(() => loadUser(), [])`

App ochilganda bir marta: “oldindan login qilganmidim?”

### F) `handleAuth(access)`

Login/Onboard muvaffaqiyatida chaqiriladi:

1. token saqlash
2. `/auth/me/`
3. `/dashboard` ga o‘tish

### G) `handleLogout`

token o‘chirish + user null + `/login`

### H) Nav

Faqat `user` borida:

```jsx
{user && (
  <nav>
    <Link to="/dashboard">Dashboard</Link>
    <Link to="/products">Products</Link>
    {user.role === "admin" && <Link to="/users">Users</Link>}
    ...
  </nav>
)}
```

Users linki faqat admin da.

### I) Routes

Public:
- `/onboard`, `/login`, `/passport/:publicId`

Private:
- `/dashboard`, `/products`, `/products/new`, `/products/:id`

Admin only:
- `/users` → `<PrivateRoute adminOnly>`

`:id` va `:publicId` — URL param (keyin `useParams`).

`/` → user bor: dashboard, yo‘q: login  
`*` → noma’lum path → `/`

---

## 4.6 `styles.css` — UI low level

UI kit o‘rniga shu fayl.

Muhim class lar:

| Class | Vazifa |
|-------|--------|
| `nav` | flex menu |
| `nav .spacer` | email/logout ni o‘ngga suradi (`flex: 1`) |
| `main` | markaz, max-width 900px |
| `form` | vertical form, max-width 420px |
| `button` | qora tugma |
| `button.secondary` | oq tugma |
| `.error` | qizil xato matn |
| `table` | oddiy border jadval |
| `.stats` / `.stat` | dashboard kartalar |
| `.section` | product detail bo‘lim ajratish |
| `.muted` | kulrang matn |

Presentatsiya: “Design system emas, oddiy CSS. Intervyu uchun har qator o‘qiladi.”

---

## 4.7 `Login.jsx` — form pattern (asosiy shablon)

Bu pattern Onboard/Users/ProductForm da ham bir xil.

```js
export default function Login({ onAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
```

- `onAuth` — prop: App dagi `handleAuth`
- `saving` — tugma disabled + text “Signing in...”

```js
async function handleSubmit(e) {
  e.preventDefault();
  setError("");
  setSaving(true);
  try {
    const res = await api.post("/auth/login/", { email, password });
    onAuth(res.data.access);
  } catch (err) {
    setError(err.response?.data?.detail || "Login failed");
  } finally {
    setSaving(false);
  }
}
```

1. reload yo‘q
2. xato tozalash
3. loading on
4. `POST /auth/login/` body: `{ email, password }`
5. javobdan `access` → App ga
6. xato bo‘lsa UI da ko‘rsat
7. loading off

JSX:

```jsx
<input value={email} onChange={(e) => setEmail(e.target.value)} />
```

Controlled input.

```jsx
{error && <p className="error">{error}</p>}
```

Xato bo‘lsagina chiqar.

---

## 4.8 `Onboard.jsx`

Login bilan deyarli bir xil, farqi:

```js
await api.post("/organizations/", {
  organization_name,
  email,
  password,
});
onAuth(res.data.access);
```

Backend org + birinchi admin yaratadi va JWT qaytaradi.

---

## 4.9 `Dashboard.jsx`

```js
useEffect(() => {
  api.get("/analytics/")
    .then((res) => setData(res.data))
    .catch(() => setError("Could not load analytics"));
}, []);
```

Sahifa ochilishi bilan analytics.

UI holatlari:
1. error → xato matn
2. `!data` → Loading
3. data bor → 4 ta raqam:
   - `total_products`
   - `published_count`
   - `unpublished_count`
   - `total_scans`

Chart yo‘q — task oddiy raqam so‘ragan.

---

## 4.10 `Users.jsx` (admin)

Ikki qism:
1. Create form → `POST /users/`
2. Table → `GET /users/`

```js
function loadUsers() {
  api.get("/users/").then((res) => setUsers(res.data))...
}
useEffect(() => { loadUsers(); }, []);
```

Create dan keyin yana `loadUsers()` — jadval yangilanadi.

```js
await api.post("/users/", { email, password, role });
```

Role select: `editor` | `admin`.

```jsx
{users.map((u) => (
  <tr key={u.id}>...</tr>
))}
```

`key={u.id}` — React list uchun unique id.

---

## 4.11 `Products.jsx`

```js
api.get("/products/") → setProducts
```

Jadvalda har nom link:

```jsx
<Link to={`/products/${p.id}`}>{p.name}</Link>
```

Create tugma:

```jsx
<Link to="/products/new"><button>Create product</button></Link>
```

---

## 4.12 `ProductForm.jsx`

Yangi product:

```js
const body = { name, description, sku, recyclability, energy_info };
if (recycled_content !== "") {
  body.recycled_content = recycled_content;
}
const res = await api.post("/products/", body);
navigate(`/products/${res.data.id}`);
```

Nima uchun `recycled_content` alohida?
- Bo‘sh string yubormaslik (backend decimal kutadi).
- Faqat to‘ldirilsa qo‘shiladi.

Yaratilgach detail sahifaga o‘tadi.

---

## 4.13 `ProductDetail.jsx` — eng katta fayl

Bu faylni 6 blok sifatida tushun.

### Blok 1 — URL id va state

```js
const { id } = useParams(); // /products/5 → id="5"
```

Ko‘p state:
- product + edit form maydonlari
- material form
- certification form
- document form

### Blok 2 — `fillForm` + `loadProduct`

```js
function fillForm(p) {
  setProduct(p);
  setName(p.name || "");
  // ...
}
```

API dan kelgan product ni formga to‘ldirish.

```js
api.get(`/products/${id}/`).then((res) => fillForm(res.data))
```

`useEffect(..., [id])` — id o‘zgasa qayta yukla.

### Blok 3 — Save / Ready / Publish

**Save:** `PATCH /products/:id/` (maydonlar)

**Set ready:** `PATCH` + `{ status: "ready" }`

**Publish (faqat admin):** `POST /products/:id/publish/`

UI shartlari:

```jsx
{product.status !== "ready" && product.status !== "published" && (
  <button onClick={handleSetReady}>Set ready</button>
)}

{user.role === "admin" && product.status === "ready" && (
  <button onClick={handlePublish}>Publish</button>
)}
```

Editor Publish ni ko‘rmaydi.

### Blok 4 — Passport URL + QR

Faqat `published` va `public_id` borida:

```js
const passportPath = `/passport/${product.public_id}`;
const passportUrl = `${window.location.origin}${passportPath}`;
```

- `window.location.origin` — frontend domain (masalan `http://164.90.212.252:3001`)
- QR shu **frontend** URL uchun (backend emas)

```jsx
<QRCodeSVG value={passportUrl} size={160} />
```

### Blok 5 — Materials / Certifications

Pattern bir xil:
1. jadvalda mavjudlar (`product.materials`)
2. pastida form
3. submit → `POST .../materials/` yoki `.../certifications/`
4. form tozalash
5. `loadProduct()` — yangilangan list

### Blok 6 — Documents (multipart)

JSON emas, fayl:

```js
const formData = new FormData();
formData.append("file", docFile);
formData.append("file_type", docFileType);
await api.post(`/products/${id}/documents/`, formData);
```

Backend `multipart/form-data` kutadi: `file` + `file_type` (`file`|`image`).

---

## 4.14 `Passport.jsx` — public

Auth yo‘q. Shuning uchun `api` emas, to‘g‘ridan `axios`:

```js
const baseURL = import.meta.env.VITE_API_BASE_URL;

await axios.get(`${baseURL}/passport/${publicId}/`);
await axios.post(`${baseURL}/passport/${publicId}/scan/`, {
  user_agent: navigator.userAgent,
});
```

Nima uchun `api` emas?
- `api` interceptor token qo‘yadi (bu yerda shart emas)
- Public page aniq token-siz ishlashi kerak

`cancelled` flag:
- component unmount bo‘lsa state update qilmaslik (memory leak / warning oldini olish)

UI bo‘limlari:
1. product info
2. sustainability
3. materials
4. certifications
5. documents

Faqat published product ochiladi (backend 404 qaytaradi aks holda).

---

# 5. API xarita (frontend → backend)

Base: `VITE_API_BASE_URL` (oxirida `/api`)

| Method | Path | Qayerdan |
|--------|------|----------|
| POST | `/organizations/` | Onboard |
| POST | `/auth/login/` | Login |
| GET | `/auth/me/` | App |
| GET | `/analytics/` | Dashboard |
| GET/POST | `/users/` | Users |
| GET/POST | `/products/` | Products / ProductForm |
| GET/PATCH | `/products/{id}/` | ProductDetail |
| POST | `/products/{id}/publish/` | ProductDetail (admin) |
| POST | `/products/{id}/materials/` | ProductDetail |
| POST | `/products/{id}/certifications/` | ProductDetail |
| POST | `/products/{id}/documents/` | ProductDetail (FormData) |
| GET | `/passport/{public_id}/` | Passport |
| POST | `/passport/{public_id}/scan/` | Passport |

Frontend yangi shape ixtiro qilmaydi.

---

# 6. Env + server (operational)

Lokal:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Server misol:

```env
VITE_API_BASE_URL=http://164.90.212.252:8001/api
```

Frontend preview: port `3001`.

Muhim:
1. Env nomi faqat `VITE_...`
2. `.env` o‘zgarsa → `npm run build` qayta
3. Backend CORS da frontend origin bo‘lishi kerak:
   `http://164.90.212.252:3001`

---

# 7. CI

`.github/workflows/ci.yml`

Push/PR:
1. checkout
2. Node 20
3. `npm ci`
4. `npm run build`

Bu deploy emas — faqat build sinovi.

---

# 8. O‘zing yozib chiqish tartibi (mashq)

Boshqa IDE da shu tartibda qayta yoz:

1. `npm create vite@latest` → React JS
2. `npm i axios react-router-dom qrcode.react`
3. `api.js` (baseURL + interceptor)
4. `styles.css` (oddiy)
5. `main.jsx` + `App.jsx` routes
6. Login + Onboard
7. Dashboard
8. Products + ProductForm
9. ProductDetail (save → ready → publish → nested)
10. Passport
11. Users (oxirida, admin)

Har bosqichda Network tab da URL to‘g‘riligini tekshir.

---

# 9. Presentatsiya checklist (hesitateless)

1. “UI kit yo‘q, plain CSS.”
2. “Vite + React + Router + Axios.”
3. “Token localStorage, har requestda Bearer — `api.js`.”
4. “PrivateRoute token + role tekshiradi.”
5. “ProductDetail: PATCH, ready, publish, materials, certs, FormData docs.”
6. “Publish dan keyin public_id, frontend passport URL, QR.”
7. “Passport public: GET + POST scan, auth yo‘q.”
8. “Env: faqat VITE_, build-time.”

---

# 10. Demo script

1. Onboard → admin yaratish
2. Dashboard raqamlari
3. Users → editor qo‘shish
4. Product create
5. Material / cert / document
6. Set ready → Publish
7. QR / passport URL ochish
8. Public passport + scan analytics da ko‘rinishi
