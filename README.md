# SS COMPUTER website

React (Vite) + Node.js + Express + MongoDB. Public site, product catalogue, inquiry system and a JWT-protected admin panel.

## Run it locally

You need Node 18+ and a MongoDB (local, or a free Atlas cluster).

```bash
npm run install:all
cp server/.env.example server/.env     # then edit server/.env
npm run seed                           # creates admin, categories, sample products
npm run dev                            # site: http://localhost:5173  API: http://localhost:5000
```

Admin panel: http://localhost:5173/admin/login
Default login comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env`. Change the password from Admin > Settings after the first login.

## Deploy as one app

```bash
npm run build      # builds client/dist
npm start          # Express serves the API, /uploads and the built site on PORT
```
Set `NODE_ENV=production`, a long random `JWT_SECRET`, and your real `MONGO_URI` on the server. Keep `server/uploads` on persistent storage (product images are saved there).

## What is managed where

| Thing | Where |
|---|---|
| Products, categories, inquiries, contact details | Admin panel |
| Services (static) | `client/src/data/content.js` (not editable from admin) |
| Brand names strip | `client/src/data/content.js` |

## Inquiries
- Every inquiry is saved in MongoDB (Admin > Inquiries: filter, mark New / Contacted / Closed, reply on WhatsApp, delete).
- Email: set `SMTP_*` and `MAIL_TO` in `server/.env`. For Gmail use an App Password. Without SMTP the inquiry is still saved.
- WhatsApp: the form and product page open `wa.me/<number>` with a prefilled message. The number is set in Admin > Settings (digits only, with country code, e.g. `917990739620`).

## API summary
Public: `GET /api/products`, `/api/products/:slug`, `/api/products/brands`, `/api/categories`, `/api/settings`, `POST /api/inquiries`
Auth: `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/password`
Admin (Bearer token): `/api/admin/stats`, `/api/admin/products` (CRUD, multipart `images`), `/api/categories` (POST/PUT/DELETE), `/api/admin/inquiries`, `PUT /api/settings`

## Folder structure
```
server/     config/ models/ middleware/ routes/ utils/ server.js
client/src  components/ pages/ admin/ context/ data/ styles/ App.jsx
```
