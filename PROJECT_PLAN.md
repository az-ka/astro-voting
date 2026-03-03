# Project: LivePulse Survey 📊
Aplikasi Survey & Polling Real-time menggunakan Astro, Svelte, dan Convex.

## 🎯 Tujuan Utama
Membangun aplikasi polling di mana hasil voting berubah secara instan (real-time) di layar semua pengguna tanpa perlu memuat ulang halaman (refresh).

## 🛠️ Tech Stack
- **Framework:** Astro (untuk struktur halaman & SEO)
- **UI Library:** Svelte (untuk komponen interaktif & grafik live)
- **Backend/Database:** Convex (untuk data real-time & fungsi serverless)
- **Styling:** Tailwind CSS v4 (Modern & High Performance)

## ✨ Fitur Utama
1. **Admin Panel (Secure):** Membuat survey baru dengan proteksi **Admin Key** (Sandi rahasia dari `.env.local`). [SELESAI]
2. **Voting Page (Anonymous):** Pengguna bisa memilih opsi tanpa perlu login (User-Friendly). [SELESAI]
3. **Live Results:** Grafik yang bergerak real-time menggunakan Svelte transition. [SELESAI]
4. **Anti-Spam Voting (Multi-Layer):**
   - **Lapis 1:** LocalStorage (Mencegah klik ganda di browser yang sama). [SELESAI]
   - **Lapis 2:** Fingerprint/ID Check di Convex (Mencegah spam dari device yang sama). [SELESAI]

## 🗄️ Rencana Skema Database (Convex)
- **Table: `polls`**
  - `question`: string
  - `options`: array of strings
  - `createdAt`: number
- **Table: `votes`**
  - `pollId`: id (referensi ke `polls`)
  - `optionIndex`: number
  - `identifier`: string (Hash IP/Fingerprint untuk anti-spam)

## 🚀 Roadmap pengerjaan
- [x] **Step 1:** Setup Schema Database di `convex/schema.ts`.
- [x] **Step 2:** Buat Fungsi Mutation `createPoll` (dengan validasi Admin Key).
- [x] **Step 3:** Buat Fungsi Query `getPoll` & Mutation `castVote` (dengan validasi Anti-Spam).
- [x] **Step 4:** Integrasi Convex Client ke Svelte di Astro.
- [x] **Step 5:** Bangun UI Dashboard Admin & Halaman Voting.

---
*Proyek ini telah diselesaikan dengan standar produksi menggunakan Astro 5, Svelte 5, dan Tailwind CSS v4.*
