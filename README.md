# CHAEKAL® 2027 — Personal Creative Archive

**A Record of Work, Thought & Creation.**  
*Not everything I made was a success. But everything I made became part of how I think.*

## Core Principle: One Data Source, Multiple Presentations
Seluruh konten (Homepage, Index, Project Detail, Synchronized CV, Saved/Featured, dan Thermal Receipt) bersumber dari satu layer data di `src/data/`:

- `src/data/profile.js` — Identitas profesional, kontak, pendidikan, skill, dan prinsip kerja.
- `src/data/collections.js` — 7 kategori arsip prioritas (`01`–`07`) beserta sistem identitas kaleng aluminium (`shape`, `finish`, `bg`, `ink`, `accent`).
- `src/lib/sound.js` — Web Audio synthesizer ringan (`can-open`, `fizz`, `soft-clink`, `micro-pop`) dengan kontrol `SOUND: ON/OFF`.
- `src/data/entries.js` — Daftar seluruh `ArchiveEntry` (pengalaman kerja, proyek produk, eksperimen brand, produksi kreatif, praktik personal, dan konsep event).
- `src/lib/archive.js` — Validasi skema, filter `visibility !== "private"`, pencarian, sorting, dan relasi antar entri.

## Cara Menambah Entry Baru (Tanpa Mengubah Layout)
Tambahkan satu objek baru ke array `window.CHAEKAL_ENTRIES` di `src/data/entries.js`:

```js
{
  id: "unique-id",
  slug: "url-friendly-slug",
  title: "Project Title",
  category: "brand-marketing", // professional-experience | product-development | brand-marketing | creative-production | independent-experiments | personal-practice | culture-event
  type: "experiment", // employment | client-project | independent-project | experiment | personal-work | event-concept
  classification: "Experimental",
  outcomeType: "Observed Outcome",
  year: 2026,
  status: "in-progress", // completed | in-progress | experimental | archived | discontinued
  visibility: "public", // "private" otomatis disembunyikan dari publik
  featured: false,
  showOnCV: false,
  shortDescription: "Ringkasan satu kalimat.",
  tags: ["Tag1", "Tag2"]
}
```

## Deploy ke Netlify Drop
Drag & drop folder `portfolio-2027/` ke `https://app.netlify.com/drop` untuk langsung mendapatkan URL publik.
