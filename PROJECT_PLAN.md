# Project: LivePulse Survey 📊 (Phase 2: Authentication & User Dashboard)
Aplikasi Survey & Polling Real-time menggunakan Astro, Svelte, dan Convex.

## 🎯 Tujuan Utama (Phase 2)
Mengintegrasikan sistem autentikasi untuk mengamankan pembuatan survey dan memberikan dashboard pribadi bagi setiap pengguna untuk mengelola survey mereka.

## 🛠️ Tech Stack Expansion
- **Auth Provider:** Clerk (Login/Register via Google, Github, Email)
- **Integration:** @clerk/astro + Convex Auth Integration
- **Frontend:** Svelte 5 + Tailwind CSS v4

## ✨ Fitur Baru
1. **User Authentication (Clerk):** Pengguna wajib login untuk membuat survey.
2. **Personal Ownership:** Menghapus "Admin Key". Survey otomatis dimiliki oleh pengguna yang membuatnya.
3. **User Dashboard:** Halaman khusus untuk melihat daftar survey yang telah dibuat oleh pengguna tersebut.
4. **Enhanced Security:** Hanya pemilik yang bisa melihat statistik mendalam atau menghapus survey (opsional).

## 🗄️ Rencana Perubahan Skema Database (Convex)
- **Table: `polls`**
  - `question`: string
  - `options`: array of strings
  - `createdAt`: number
  - `authorId`: string (ID unik dari Clerk) [BARU]
- **Table: `votes`** (Tetap sama)

## 🚀 Roadmap Pengerjaan Phase 2
- [ ] **Step 6:** Setup Clerk Dashboard & Integrasi ke Astro.
- [ ] **Step 7:** Update Schema Convex untuk mendukung `authorId`.
- [ ] **Step 8:** Migrasi fungsi `createPoll` untuk menggunakan `ctx.auth` (menghapus `adminKey`).
- [ ] **Step 9:** Buat Fungsi Query `listMyPolls` untuk menarik data survey milik user.
- [ ] **Step 10:** Bangun UI Dashboard "My Polls" menggunakan Svelte.
- [ ] **Step 11:** Tambahkan tombol Login/Logout di Header.
