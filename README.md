# Pasfoto.id Clone (AI Powered)

Aplikasi web sederhana untuk membuat pas foto profesional secara otomatis menggunakan kecerdasan buatan (AI) Google Gemini. Aplikasi ini dapat menghapus latar belakang foto selfie dan menggantinya dengan warna standar dokumen resmi (Merah/Biru).

## Fitur Utama

- 📸 **Upload Mudah**: Drag & drop atau pilih file dari galeri.
- 🤖 **AI Removal**: Menghapus background secara otomatis menggunakan model `gemini-2.5-flash-image`.
- 🎨 **Ganti Background**: Pilihan warna Merah (Ganjil), Biru (Genap), dan Putih (Visa).
- 📐 **Auto Crop**: Mengatur rasio foto menjadi 3:4 (Standar Pas Foto).
- ⚡ **Cepat & Ringan**: Dibangun menggunakan React dan Vite.

## Cara Menggunakan (Lokal)

1. Clone repository ini.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Buat file `.env` (opsional untuk lokal) atau set environment variable `API_KEY` dengan API Key Google Gemini kamu.
4. Jalankan server development:
   ```bash
   npm run dev
   ```

## Cara Deploy ke Netlify

Aplikasi ini sudah dikonfigurasi untuk **Netlify**.

1. Upload repository ini ke GitHub kamu.
2. Buka Dashboard Netlify -> **Add New Site** -> **Import from Git**.
3. Pilih repository ini.
4. Di bagian **Build settings**, biarkan default (karena sudah ada `netlify.toml`).
5. **PENTING**: Masuk ke **Advanced** atau **Environment Variables**, tambahkan:
   - Key: `API_KEY`
   - Value: `[Masukkan API Key Google Gemini Anda di sini]`
6. Klik **Deploy**.

## Teknologi

- React + TypeScript
- Vite
- Tailwind CSS
- Google Gemini API SDK

## Lisensi

MIT
