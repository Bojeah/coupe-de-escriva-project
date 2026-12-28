# 🏆 Coupe De Escriva

**Official Sports Tournament Website for Pan-Atlantic University**

Coupe De Escriva is the official platform for the largest sports tournament at Pan-Atlantic University. The website delivers **real-time updates** on fixtures, scores, results, and news across multiple sports including football, basketball, and volleyball.

Built with a **modern tech stack**, it offers fast performance, seamless interaction, and a scalable architecture that supports over **600+ active users**.

---

## 🚀 Features

* 📊 **Real-Time Updates** – fixtures, scores, results, and news.
* 🏀 **Multi-Sport Support** – football, basketball & volleyball.
* ⚡ **Optimized Performance** – SSR with Vite + React + TypeScript.
* 📱 **PWA Ready** – installable, offline-first experience.
* 🛠 **API-Driven** – NestJS backend with versioned APIs.
* 📖 **Swagger Docs** – clear and interactive API documentation.
* 📂 **Monorepo** – powered by Turbo for efficient builds.

---

## 🛠 Tech Stack

**Frontend:** React, TypeScript, Tailwind CSS, Vite
**Backend:** NestJS, MongoDB, Swagger
**Other Tools:** TurboRepo, PWA

---

## 📸 Screenshots  

| ![Screenshot 1](https://github.com/user-attachments/assets/074434a8-914d-4836-97e8-0052bbab5fda) | ![Screenshot 2](https://github.com/user-attachments/assets/8b681c70-64df-439d-96f9-3dde5b997e12) |
|-------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| ![Screenshot 3](https://github.com/user-attachments/assets/9d21eb12-5563-44d6-b8cb-b5c01bbac64e) | ![Screenshot 4](https://github.com/user-attachments/assets/97f30188-a119-43c9-976e-848d60e46ddb) |
| ![Screenshot 5](https://github.com/user-attachments/assets/10ee3351-8781-4694-b505-7354c6560ae4) | ![Screenshot 6](https://github.com/user-attachments/assets/5a8efcb6-6598-4905-bfe9-1d1011bbfb0f) |


---

## 🔗 Links

* **Live Site**: https://coupedeescriva.netlify.app/
* **GitHub Repo**: https://github.com/francisojeah/coupe-de-escriva-project
* **API Docs**: https://coupe-de-escriva-backend.onrender.com/api#/

---

## ⚙️ Setup & Installation

1. Clone the repo:

   ```bash
   git clone https://github.com/francisojeah/coupe-de-escriva-project
   cd coupe-de-escriva-project
   ```
2. Install the pinned Node.js 20.19.0 runtime:

   ```bash
   nvm use
   ```

   If you do not use `nvm`, use Node.js 20.19.0 or a compatible Node 20 release.

3. Install dependencies reproducibly:

   ```bash
   npm ci
   ```

4. Create local environment files:

   ```bash
   cp apps/coupe-backend/.env.example apps/coupe-backend/.env
   cp apps/coupe-frontend/.env.example apps/coupe-frontend/.env
   ```

   Required backend settings include `DB_URI`, `JWT_SECRET`, Google OAuth credentials,
   SMTP credentials, frontend/backend URLs, Swagger metadata, and YouTube credentials.
   The frontend requires `VITE_REACT_APP_GOOGLE_CLIENT_ID`.

5. Run the applications:

   ```bash
   npm run dev --workspace=coupe-backend
   npm run dev --workspace=coupe-frontend
   ```

   The frontend is available at `http://localhost:5173` by default. In development,
   API requests are proxied to `VITE_BACKEND_URL` (defaults to
   `http://127.0.0.1:3000`); change it in `apps/coupe-frontend/.env` if the backend
   uses another port. To test from a phone on the same Wi-Fi, open
   `http://<your-computer-LAN-IP>:5173`. The Vite dev server listens on the local
   network; use it only on a trusted network. Production builds continue to use the
   deployed backend URL.

## ✅ Tests and checks

```bash
npm run lint
npm run build
npm run test:ci
npm run test --workspace=coupe-backend
npm run test:e2e --workspace=coupe-backend
npm run test --workspace=coupe-frontend
```
