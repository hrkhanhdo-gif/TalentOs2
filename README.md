# TalentOS

## 📖 Project Overview
TalentOS is a modern **Talent Management & Recruitment** platform built with **Next.js (App Router)**, **React**, and **TypeScript**. It provides a suite of tools for:
- **Personal Income Tax (PIT) calculator** – compliant with the 2026 regulations.
- **Salary Gross ↔ Net calculator** – supports the latest minimum wage tables for all 34 Vietnamese provinces.
- **QR‑code based interview scheduling** and **AI‑powered interview assistance**.
- **Dashboard** for candidates, projects, tickets, and documents.
- **Supabase** integration for authentication, real‑time data, and storage.
- **AI interview engine** powered by Gemini/ChatGPT for automated candidate evaluation.

The application follows a **premium UI/UX** design with glass‑morphism, smooth gradients, and micro‑animations, ensuring a polished user experience.

---
## ✨ Key Features
- **PIT & Salary calculators** – multi‑year support (2025/2026) with region‑specific minimum wages.
- **Dynamic region data** – `PROVINCES_DATA` stored as arrays for multiline display.
- **AI interview assistant** – generates questions, records answers, and provides scoring.
- **QR code generator** – quick interview link sharing.
- **Real‑time dashboard** – tickets, projects, candidates, and documents.
- **Supabase auth & storage** – secure login, role‑based access, file uploads.
- **Responsive design** – works on desktop and mobile devices.

---
## 🛠️ Technology Stack
| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js (App Router) • React 18 • TypeScript • Tailwind CSS (custom design system) |
| **State Management** | React Context (`AppContext`) |
| **Backend / API** | Next.js API routes • Supabase (PostgreSQL, Auth, Storage) |
| **AI** | Gemini / OpenAI APIs (interview engine) |
| **Testing** | Jest & React Testing Library |
| **CI/CD** | GitHub Actions (install, lint, type‑check, build) |
| **Deployment** | Vercel (recommended) |

---
## 🚀 Getting Started
### Prerequisites
- **Node.js** >= 18 (LTS) 
- **npm** (or **yarn**) 
- **Git** 
- Supabase account (for local dev you can use the provided demo project) 
- Optional: **GitHub CLI** (`gh`) for repo creation

### Clone the repository
```bash
# If the repo already exists on GitHub, clone it:
git clone <repo‑url>
cd ats-v8
```

### Install dependencies
```bash
npm install   # or yarn install
```

### Configure environment variables
Create a `.env.local` file at the project root:
```dotenv
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_GEMINI_API_KEY=your-gemini-api-key   # for AI interview
```
> **Tip:** You can copy the example from `example.env` if it exists.

### Run the development server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser. The app should load with the dashboard.

### Build for production
```bash
npm run build   # creates .next output
npm start       # runs the built app
```

### Run tests
```bash
npm test
```

---
## 📂 Project Structure
```
ats-v8/
├─ .github/                 # GitHub Actions workflows
│   └─ workflows/ci.yml
├─ src/
│   ├─ app/                 # Next.js App Router pages
│   │   ├─ dashboard/       # Dashboard pages (tickets, candidates, projects, …)
│   │   ├─ tools/           # PIT, Salary, QR, … calculators
│   │   ├─ test-portal/     # AI interview test portal
│   │   └─ layout.tsx       # Root layout with header/footer
│   ├─ components/          # Reusable UI components (modals, cards, tables)
│   ├─ lib/                 # Utility libraries (supabase client, types, sourcing)
│   ├─ context/             # React Context (AppContext)
│   └─ styles/              # Global CSS / Tailwind config
├─ public/                  # Static assets (images, icons)
├─ .gitignore               # Ignored files/folders
├─ README.md                # ← This file
├─ package.json
├─ tsconfig.json
└─ next.config.js
```

---
## 🤝 Contributing
1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Make your changes and ensure tests pass.
4. Commit with clear messages and push: `git push origin feature/your-feature`.
5. Open a Pull Request targeting `main`.

Please follow the **Code of Conduct** (add `CODE_OF_CONDUCT.md` if needed) and the **Contributing Guidelines** (`CONTRIBUTING.md`).

---
## 📄 License
This project is licensed under the **MIT License** – see `LICENSE` for details.

---
## 📞 Contact
- **Author:** Trung Khánh
- **Email:** trungkhanh@example.com
- **GitHub:** https://github.com/trungkhanh

Feel free to open issues or submit PRs for improvements!