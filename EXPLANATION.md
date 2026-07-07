# Mini-ERP System — Dokumentasi Teknis

> **Enterprise Resource Planning** untuk manajemen inventori, pembelian, penjualan, akuntansi, dan operasional bisnis skala UKM.

---

## Daftar Isi

1. [Gambaran Proyek](#1-gambaran-proyek)
2. [Arsitektur Sistem](#2-arsitektur-sistem)
3. [Tumpukan Teknologi](#3-tumpukan-teknologi)
4. [Desain Database](#4-desain-database)
5. [Referensi API](#5-referensi-api)
6. [Model Keamanan](#6-model-keamanan)
7. [Logika Bisnis](#7-logika-bisnis)
8. [Infrastruktur &amp; DevOps](#8-infrastruktur--devops)
9. [Instalasi &amp; Setup](#9-instalasi--setup)
10. [Data Demo](#10-data-demo)

---

## 1. Gambaran Proyek

Mini-ERP adalah **aplikasi enterprise full-stack** yang dirancang untuk bisnis skala UKM dalam mengelola operasional sehari-hari. Aplikasi ini menyediakan pelacakan inventori secara real-time, manajemen pesanan pembelian dan penjualan, akuntansi keuangan, serta kontrol akses berbasis peran — semuanya dapat diakses melalui antarmuka web modern.

### Fitur Utama

| Modul                        | Kemampuan                                                                                             |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Dashboard**          | KPI real-time, grafik pendapatan, penjualan per kategori, peringatan stok rendah, piutang jatuh tempo |
| **Inventori**          | Pelacakan stok multi-gudang, jejak audit pergerakan, peringatan stok minimum                          |
| **Purchase Order**     | Siklus Buat → Konfirmasi → Terima, auto-numbering (PO-YYYYMM-XXXX), manajemen pemasok               |
| **Sales Order**        | Siklus Buat → Konfirmasi → Kirim, manajemen pelanggan, pengurangan stok saat pengiriman             |
| **Faktur**             | Otomatis dibuat dari pesanan yang dikirim, layout cetak A4, pelacakan pembayaran                      |
| **Akuntansi**          | Bagan akun, jurnal double-entry, neraca saldo dengan validasi debit/kredit                            |
| **Manajemen Pengguna** | 18 pengguna dalam 3 peran, autentikasi JWT, akses berbasis izin                                       |

---

## 2. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────────────┐
│                        LAPISAN KLIEN                                 │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  React 18 + TypeScript + Vite 6                               │  │
│  │  Tailwind CSS 4 + shadcn/ui + Recharts                        │  │
│  │  Port: 5173 (dev)                                             │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
│                             │  REST / JSON                         │
│                             │  JWT Bearer Token                    │
├─────────────────────────────┼───────────────────────────────────────┤
│                        LAPISAN API                                  │
│  ┌──────────────────────────┴───────────────────────────────────┐  │
│  │  Spring Boot 3.4 + Java 21                                    │  │
│  │  Spring Security + JWT (jjwt 0.12)                            │  │
│  │  Spring Data JPA + Hibernate 6                                │  │
│  │  Port: 8080                                                   │  │
│  │                                                               │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │  │
│  │  │ Auth     │  │ Items    │  │ Purchase │  │ Sales    │    │  │
│  │  │Controller│  │Controller│  │Controller│  │Controller│    │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │  │
│  │       │             │             │             │            │  │
│  │  ┌────┴─────────────┴─────────────┴─────────────┴────┐      │  │
│  │  │           Lapisan Service (12 service)             │      │  │
│  │  │     @Transactional, logika bisnis, validasi        │      │  │
│  │  └──────────────────────┬────────────────────────────┘      │  │
│  │                         │                                    │  │
│  │  ┌──────────────────────┴────────────────────────────┐      │  │
│  │  │        Lapisan Repository (19 interface)           │      │  │
│  │  │        Spring Data JPA + query kustom              │      │  │
│  │  └──────────────────────┬────────────────────────────┘      │  │
│  └─────────────────────────┼───────────────────────────────────┘  │
├─────────────────────────────┼───────────────────────────────────────┤
│                      LAPISAN DATA                                   │
│  ┌──────────────────────────┴───────────────────────────────────┐  │
│  │  ┌────────────────┐                                           │  │
│  │  │  HikariCP Pool  │  minimum-idle: 4                         │  │
│  │  │                 │  maximum-pool-size: 20                    │  │
│  │  │  #1 #2 #3 #4   │  pool-name: MiniErpHikariPool            │  │
│  │  └───────┬────────┘                                           │  │
│  │          │  JDBC                                              │  │
│  │  ┌───────┴────────┐                                           │  │
│  │  │  PostgreSQL 16  │  18 tabel, 200+ item, jejak audit         │  │
│  │  │  Flyway 10.x   │  Migrasi skema berversi                  │  │
│  │  └────────────────┘                                           │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### Alur Request (Contoh: Membuat Purchase Order)

```
Pengguna klik "Confirm PO"
  → React mengirim POST /api/v1/purchase-orders
  → Vite proxy meneruskan ke :8080
  → JwtAuthenticationFilter memvalidasi token
  → PurchaseOrderController menerima request
  → PurchaseOrderService.create():
     1. Generate nomor PO via DocumentSequenceService
     2. Validasi supplier & item tersedia
     3. Hitung subtotal, pajak, grand total
     4. INSERT purchase_orders + purchase_order_items
     5. Jika "Confirm": INSERT stock_movements + UPDATE inventory
     Semua dalam satu @Transactional — atomik!
  → Response JSON dikembalikan ke frontend
```

---

## 3. Tumpukan Teknologi

### Backend (Java)

| Komponen    | Teknologi                | Versi      | Fungsi                     |
| ----------- | ------------------------ | ---------- | -------------------------- |
| Runtime     | OpenJDK                  | 21 LTS     | Mesin virtual Java         |
| Framework   | Spring Boot              | 3.4.3      | DI, MVC, auto-config       |
| Keamanan    | Spring Security + JWT    | 6.4 / 0.12 | Autentikasi + Otorisasi    |
| ORM         | Hibernate + JPA          | 6.6        | Object-relational mapping  |
| Migrasi     | Flyway                   | 10.20      | Skema DB berversi          |
| Pool        | HikariCP                 | 5.1        | JDBC connection pooling    |
| Dokumentasi | springdoc-openapi        | 2.8        | Swagger UI                 |
| Build       | Gradle                   | 8.12       | Otomatisasi build          |
| Testing     | JUnit 5 + TestContainers | —         | Unit + integration testing |

### Frontend (Node.js)

| Komponen  | Teknologi         | Versi | Fungsi                |
| --------- | ----------------- | ----- | --------------------- |
| Runtime   | Node.js           | 24.13 | Mesin JavaScript      |
| Framework | React             | 18.3  | Komponen UI           |
| Bahasa    | TypeScript        | —    | Keamanan tipe         |
| Build     | Vite              | 6.3   | Dev server + bundling |
| Styling   | Tailwind CSS      | 4.1   | Utility-first CSS     |
| Komponen  | shadcn/ui + Radix | —    | Primitif UI aksesibel |
| Grafik    | Recharts          | 2.15  | Visualisasi dashboard |
| Router    | React Router      | 7.13  | Routing sisi klien    |
| Ikon      | Lucide React      | 0.487 | Pustaka ikon SVG      |

### Database

| Komponen        | Teknologi  | Versi |
| --------------- | ---------- | ----- |
| RDBMS           | PostgreSQL | 16.14 |
| Connection Pool | HikariCP   | 5.1   |
| Migration Tool  | Flyway     | 10.20 |

---

## 4. Desain Database

### Diagram Entity-Relationship

```
                                 ┌──────────────────┐
                                 │     users        │
                                 │ (18 baris)       │
                                 └────────┬─────────┘
                                          │ created_by
                    ┌─────────────────────┼─────────────────────┐
                    │                     │                     │
              ┌─────┴──────┐      ┌──────┴──────┐      ┌──────┴──────┐
              │ purchase_   │      │ sales_       │      │ journal_     │
              │ orders (46) │      │ orders (53)  │      │ entries (60) │
              └─────┬──────┘      └──────┬──────┘      └──────┬──────┘
                    │ 1:N                │ 1:N                │ 1:N
              ┌─────┴──────┐      ┌──────┴──────┐      ┌──────┴──────┐
              │ po_items    │      │ so_items     │      │ je_lines    │
              └─────────────┘      └──────┬──────┘      │ (195 baris) │
                                          │              └─────────────┘
                    ┌─────────────────────┤
                    │                     │
              ┌─────┴──────┐      ┌──────┴──────┐
              │ stock_      │      │ invoices     │
              │ movements   │      │ (29 baris)   │
              │ (162 baris) │      └──────┬──────┘
              └─────┬──────┘              │ 1:N
                    │               ┌──────┴──────┐
              ┌─────┴──────┐      │ inv_items    │
              │ inventory   │      └─────────────┘
              │ (snapshot)  │
              └─────┬──────┘
                    │
    ┌───────────────┼───────────────┐
    │               │               │
┌───┴───┐     ┌────┴────┐    ┌────┴────┐
│ items │     │suppliers│    │customers│
│ (212) │     │  (28)   │    │  (28)   │
└───────┘     └─────────┘    └─────────┘
```

### Inventaris Tabel

| #  | Tabel                    | Baris | Deskripsi                                   |
| -- | ------------------------ | ----- | ------------------------------------------- |
| 1  | `users`                | 18    | Autentikasi + profil (3 peran)              |
| 2  | `companies`            | 1     | Pengaturan perusahaan                       |
| 3  | `warehouses`           | 3     | Penyimpanan multi-lokasi                    |
| 4  | `items`                | 212   | Data induk produk                           |
| 5  | `suppliers`            | 28    | Direktori pemasok                           |
| 6  | `customers`            | 28    | Direktori pelanggan                         |
| 7  | `inventory`            | —    | Snapshot stok terkini per item + gudang     |
| 8  | `stock_movements`      | 162   | Jejak audit: setiap IN / OUT / ADJUSTMENT   |
| 9  | `purchase_orders`      | 46    | Header PO (Draft → Confirmed → Received)  |
| 10 | `purchase_order_items` | —    | Item baris PO                               |
| 11 | `sales_orders`         | 53    | Header SO (Pending → Confirmed → Shipped) |
| 12 | `sales_order_items`    | —    | Item baris SO                               |
| 13 | `invoices`             | 29    | Header faktur (otomatis dari SO)            |
| 14 | `invoice_items`        | —    | Item baris faktur                           |
| 15 | `chart_of_accounts`    | 13    | Bagan akun buku besar                       |
| 16 | `journal_entries`      | 60    | Header jurnal akuntansi                     |
| 17 | `journal_entry_lines`  | 195   | Entri debit/kredit                          |
| 18 | `document_sequences`   | —    | Auto-numbering (PO/SO/INV/JR)               |

### Keputusan Desain Utama

**Inventori Double-Entry**: Tabel `inventory` menyimpan *snapshot terkini* (pembacaan cepat), sementara `stock_movements` menyediakan *jejak audit lengkap* (log append-only). Setiap perubahan stok dapat dilacak: siapa, kapan, dari dokumen mana.

**Soft Delete**: Item, pemasok, dan pelanggan menggunakan boolean `active` alih-alih DELETE fisik. Dokumen transaksional menggunakan siklus hidup berbasis status.

**Auto-Numbering**: Tabel `document_sequences` khusus dengan penguncian tingkat baris memastikan nomor dokumen bisnis tanpa celah (PO-202606-0001, SO-202606-0001, dll.)

---

## 5. Referensi API

### Autentikasi

```
POST   /api/v1/auth/login              Login → token JWT
PUT    /api/v1/auth/change-password     Ganti password
```

### Dashboard

```
GET    /api/v1/dashboard               Statistik, grafik, stok rendah, piutang jatuh tempo
```

### Items (CRUD)

```
GET    /api/v1/items                   List (terpaginasi, dapat dicari)
GET    /api/v1/items/{id}             Detail by ID
POST   /api/v1/items                  Buat baru [Admin, Manager]
PUT    /api/v1/items/{id}             Ubah [Admin, Manager]
DELETE /api/v1/items/{id}             Soft-delete [Admin saja]
```

### Purchase Orders

```
GET    /api/v1/purchase-orders         List (filter status, dapat dicari)
GET    /api/v1/purchase-orders/{id}   Detail PO
POST   /api/v1/purchase-orders        Buat PO [Admin, Manager]
PUT    /api/v1/purchase-orders/{id}   Ubah (hanya Draft)
PATCH  /api/v1/purchase-orders/{id}/confirm   Draft → Confirmed
PATCH  /api/v1/purchase-orders/{id}/receive   Confirmed → Received (+ inventori)
```

### Sales Orders

```
GET    /api/v1/sales-orders            List (filter status, dapat dicari)
GET    /api/v1/sales-orders/{id}      Detail SO
POST   /api/v1/sales-orders           Buat SO [Admin, Manager]
PUT    /api/v1/sales-orders/{id}      Ubah (hanya Pending)
PATCH  /api/v1/sales-orders/{id}/confirm    Pending → Confirmed
PATCH  /api/v1/sales-orders/{id}/ship       Confirmed → Shipped (- inventori)
PATCH  /api/v1/sales-orders/{id}/cancel     → Cancelled
```

### Inventori

```
GET    /api/v1/inventory               List (filter gudang, status)
GET    /api/v1/inventory/summary       Statistik agregat
```

### Faktur

```
GET    /api/v1/invoices/{id}           Detail faktur (dapat dicetak)
POST   /api/v1/invoices                Generate dari SO [Admin, Manager]
```

### Akuntansi

```
GET    /api/v1/trial-balance           Neraca saldo per tanggal
```

### Pengaturan

```
GET    /api/v1/company                 Info perusahaan
PUT    /api/v1/company                 Ubah [Admin saja]
GET    /api/v1/users/me               Profil pengguna saat ini
PUT    /api/v1/users/me               Ubah profil
```

### Dropdown (untuk form select)

```
GET    /api/v1/dropdowns/items         [{value, label}]
GET    /api/v1/dropdowns/suppliers     [{value, label}]
GET    /api/v1/dropdowns/customers     [{value, label}]
GET    /api/v1/dropdowns/warehouses    [{value, label}]
GET    /api/v1/dropdowns/categories    ["Electronics", ...]
GET    /api/v1/dropdowns/units         ["pcs", "kg", "liter", "box"]
```

### Format Response

Semua endpoint mengembalikan envelope yang konsisten:

```json
// Sukses (item tunggal)
{
  "success": true,
  "data": { "id": 1, "itemCode": "ITM-0001", ... }
}

// Sukses (terpaginasi)
{
  "success": true,
  "data": {
    "content": [ ... ],
    "page": 0,
    "size": 20,
    "totalElements": 212,
    "totalPages": 11
  }
}

// Error
{
  "type": "about:blank",
  "title": "Forbidden",
  "status": 403,
  "detail": "Access denied"
}
```

### Paginasi

Semua endpoint list mendukung:

- `?page=0` (berbasis nol, default 0)
- `?size=20` (default 20, maks 100)
- `?search=kata_kunci` (pencocokan fuzzy nama/kode)
- `?sortBy=itemName&sortDir=asc`

---

## 6. Model Keamanan

### Alur Autentikasi

```
1. Pengguna mengirim POST /api/v1/auth/login { username, password }
2. Server memvalidasi terhadap hash BCrypt di tabel users
3. Server membuat JWT dengan klaim:
     sub: userId (contoh: "1")
     username: "admin"
     role: "Administrator"
     iat: 1712345678
     exp: 1712432078  (+24 jam)
4. Klien menyimpan token di localStorage
5. Semua request selanjutnya menyertakan: Authorization: Bearer <token>
6. JwtAuthenticationFilter mengekstrak dan memvalidasi token
7. SecurityContextHolder diisi dengan principal pengguna
```

### Kontrol Akses Berbasis Peran

| Aksi                              | Administrator | Manager | Staff |
| --------------------------------- | :-----------: | :-----: | :---: |
| Lihat Dashboard, Items, Inventory |      ✅      |   ✅   |  ✅  |
| Lihat PO, SO, Faktur              |      ✅      |   ✅   |  ✅  |
| Buat/Ubah Items                   |      ✅      |   ✅   |  ❌  |
| Hapus Items                       |      ✅      |   ❌   |  ❌  |
| Buat/Konfirmasi/Terima PO         |      ✅      |   ✅   |  ❌  |
| Buat/Konfirmasi/Kirim SO          |      ✅      |   ✅   |  ❌  |
| Pengaturan (Perusahaan, Pengguna) |      ✅      |   ❌   |  ❌  |
| Neraca Saldo                      |      ✅      |   ✅   |  ✅  |

### Pengguna (18 Total)

| Peran         | Nama Pengguna                                                                                         | Password     |
| ------------- | ----------------------------------------------------------------------------------------------------- | ------------ |
| Administrator | `admin`, `admin_budi`, `admin_rita`, `admin_andi`, `admin_sari`, `admin_eko`              | `admin123` |
| Manager       | `manager`, `manager_ani`, `manager_bayu`, `manager_citra`, `manager_dodi`, `manager_elsa` | `admin123` |
| Staff         | `staff`, `staff_fajar`, `staff_gita`, `staff_hendra`, `staff_indah`, `staff_joko`         | `admin123` |

---

## 7. Logika Bisnis

### Pergerakan Inventori (Pelacakan Double-Entry)

Setiap perubahan stok menghasilkan catatan audit yang tidak dapat diubah:

```
PO Diterima (Stok MASUK):
  inventory.qty_on_hand += qty_diterima
  stock_movements INSERT: type='IN', qty_before=X, qty_change=+N, qty_after=X+N

SO Dikirim (Stok KELUAR):
  Cek: inventory.qty_on_hand >= qty_pesanan  (throw jika tidak cukup)
  inventory.qty_on_hand -= qty_pesanan
  stock_movements INSERT: type='OUT', qty_before=Y, qty_change=-N, qty_after=Y-N
```

### Alur Status

```
Purchase Order:      Draft ──→ Confirmed ──→ Received
                     (dapat diedit) (terkunci)  (+inventori)

Sales Order:         Pending ──→ Confirmed ──→ Shipped
                     (dapat diedit) (terkunci)   (-inventori)

Semua status → Cancelled (sebelum status terminal)
```

### Auto-Numbering Dokumen

```
Format:   {KODE}-{YYYYMM}-{NNNN}
Contoh:   PO-202606-0001, SO-202606-0042, INV-202606-0015

Implementasi: Tabel document_sequences dengan SELECT ... FOR UPDATE
              memastikan penomoran tanpa celah dan thread-safe.
```

### Batasan Transaksi

Semua transisi status (confirm/receive/ship) berjalan dalam `@Transactional`. Pergerakan stok dan pembaruan inventori dieksekusi secara atomik — semua berhasil atau semua dibatalkan (rollback). Tidak ada status parsial yang mungkin terjadi.

---

## 8. Infrastruktur & DevOps

### Lingkungan Pengembangan

```bash
# Prasyarat
Java 21 (OpenJDK Temurin)    — ~/tools/jdk21
Gradle 8.12                  — ~/tools/gradle/gradle-8.12
Node.js 24.13                — ~/tools/node-v24.13.1-linux-x64
PostgreSQL 16                — localhost:5432
```

### Konfigurasi Connection Pool

```yaml
# application.yml
hikari:
  minimum-idle: 4           # 4 koneksi selalu siap di pool
  maximum-pool-size: 20     # Skala naik hingga 20 saat beban tinggi
  idle-timeout: 300000      # Lepas koneksi idle setelah 5 menit
  max-lifetime: 1200000     # Usia maksimal koneksi 20 menit
  connection-timeout: 30000 # Timeout antrian 30 detik
  initialization-fail-timeout: -1  # Inisialisasi eager — gagal cepat
  pool-name: MiniErpHikariPool
```

### Build & Jalankan

```bash
# Cepat (frontend + backend sekaligus)
./start.sh     # Timeout backend 7 menit, otomatis jalankan Vite

# Manual
Terminal 1: cd backend && ./gradlew bootRun    # :8080
Terminal 2: cd ~/mini-erp-app && npx vite      # :5173

# Hentikan semua
./stop.sh
```

### Vite Proxy (Pengembangan)

```typescript
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',  // Backend
      changeOrigin: true,
    }
  }
}
```

### Migrasi Flyway

```
db/migration/
├── V1__Core_tables.sql                    — users, companies, items, warehouses
├── V2__Inventory_and_stock_movements.sql   — inventory, stock_movements
├── V3__Purchase_orders.sql                 — purchase_orders, po_items
├── V4__Sales_orders.sql                    — sales_orders, so_items
├── V5__Invoices.sql                        — invoices, invoice_items
├── V6__Accounting.sql                      — chart_of_accounts, journal_entries, je_lines
├── V7__Document_sequences.sql              — auto-numbering
└── V8__Seed_data.sql                       — admin users, COA, warehouses
```

### Pemantauan

| Endpoint                 | Fungsi                             |
| ------------------------ | ---------------------------------- |
| `GET /actuator/health` | Health check (`{"status":"UP"}`) |
| `GET /swagger-ui.html` | Dokumentasi API interaktif         |
| `GET /v3/api-docs`     | Spesifikasi OpenAPI 3.1 (JSON)     |
| `/h2-console`          | Konsol DB (hanya profil dev)       |

---

## 9. Instalasi & Setup

### Prasyarat

- **Java 21+** (disarankan OpenJDK Temurin)
- **Node.js 20+** (untuk frontend)
- **PostgreSQL 16+** (berjalan di localhost:5432)
- **Gradle 8+** (wrapper sudah disertakan)

### Setup Database

```sql
-- Buat pengguna dan database (jalankan sekali)
CREATE ROLE rangga WITH LOGIN SUPERUSER PASSWORD 'minierp123';
CREATE DATABASE minierp OWNER rangga;
```

### Konfigurasi Aplikasi

Edit `backend/app/src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/minierp
    username: rangga           # Pengguna PostgreSQL Anda
    password: minierp123        # Password PostgreSQL Anda
```

### Build & Mulai

```bash
# 1. Masuk ke direktori proyek
cd /mnt/l/mini-erp

# 2. Jalankan semuanya
./start.sh

# 3. Buka browser
# Frontend: http://localhost:5173
# Swagger:  http://localhost:8080/swagger-ui.html
```

### Login

```
Username: admin
Password: admin123
```

---

## 10. Data Demo

Sistem dilengkapi dengan data demo komprehensif yang siap digunakan untuk evaluasi:

| Entitas         | Jumlah | Detail                                           |
| --------------- | ------ | ------------------------------------------------ |
| Pengguna        | 18     | 6 Admin, 6 Manager, 6 Staff                      |
| Items           | 212    | Elektronik, Furnitur, Alat Tulis Kantor, Lainnya |
| Pemasok         | 28     | Perusahaan Indonesia dengan kontak lengkap       |
| Pelanggan       | 28     | Profil klien yang beragam                        |
| Purchase Orders | 46     | Campuran Draft, Confirmed, Received              |
| Sales Orders    | 53     | Campuran Pending, Confirmed, Shipped             |
| Faktur          | 29     | Otomatis dibuat dari pesanan yang dikirim        |
| Stock Movements | 162    | Jejak audit IN/OUT lengkap                       |
| Journal Entries | 60     | 3 bulan entri akuntansi                          |
| Journal Lines   | 195    | Debit/kredit seimbang di 13 akun                 |

### Contoh Metrik Dashboard

```
Items:              212
Penjualan Bulanan:  Rp 2.353.097.692
Stok Rendah:        48 item
Faktur Jatuh Tempo: 10
Tren Pendapatan:    6 bulan
Neraca Saldo:       Seimbang ✅
```

---

## Lampiran A: Struktur File Proyek

```
mini-erp/
├── EXPLANATION.md                     # Dokumen ini
├── start.sh                           # Peluncur satu perintah (backend + frontend)
├── stop.sh                            # Hentikan semua layanan
├── README.md                          # Panduan memulai cepat
│
├── backend/                           # Spring Boot (Java 21)
│   ├── build.gradle.kts               # Dependensi & konfigurasi build
│   ├── settings.gradle.kts            # Pengaturan proyek
│   ├── gradle.properties              # Optimasi Gradle
│   └── app/src/
│       ├── main/java/com/minierp/
│       │   ├── MiniErpApplication.java
│       │   ├── config/                # Security, CORS, Swagger, Audit
│       │   ├── security/              # JWT Provider, Filter, UserDetails
│       │   ├── entity/                # 19 entitas JPA
│       │   ├── repository/            # 19 repositori Spring Data
│       │   ├── dto/                   # DTO Request & Response
│       │   ├── service/               # 12 service logika bisnis
│       │   ├── controller/            # 10 REST controller
│       │   └── exception/             # Penanganan error global
│       └── resources/
│           ├── application.yml         # Konfigurasi produksi (PostgreSQL)
│           ├── application-dev.yml     # Konfigurasi pengembangan (H2)
│           └── db/migration/           # 8 migrasi SQL Flyway
│
├── src/                               # Frontend React (TypeScript)
│   ├── lib/
│   │   ├── api.ts                     # API client (JWT, error handling)
│   │   └── auth.tsx                   # Auth context (login, logout, user)
│   └── app/
│       ├── App.tsx                    # Komponen root
│       ├── routes.tsx                 # Konfigurasi React Router
│       ├── layouts/
│       │   └── DashboardLayout.tsx    # Shell Sidebar + TopBar
│       ├── components/
│       │   ├── Sidebar.tsx            # Navigasi sidebar
│       │   ├── TopBar.tsx             # Pencarian, notifikasi, avatar
│       │   ├── ItemModal.tsx          # Modal tambah/edit item
│       │   └── ui/                    # 50+ komponen shadcn/ui
│       └── pages/
│           ├── LoginPage.tsx          # Autentikasi
│           ├── Dashboard.tsx          # Dashboard KPI
│           ├── ItemsPage.tsx          # Data induk item
│           ├── CreatePurchaseOrder.tsx # Form PO
│           ├── CreateSalesOrder.tsx   # Form SO
│           ├── SalesPage.tsx          # Daftar SO
│           ├── InventoryStock.tsx     # Saldo stok
│           ├── TrialBalance.tsx       # Laporan akuntansi
│           ├── SettingsPage.tsx       # Pengaturan perusahaan & user
│           └── InvoicePreview.tsx     # Faktur cetak
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Lampiran B: Keputusan Arsitektur Utama

| Keputusan                                       | Alasan                                                         |
| ----------------------------------------------- | -------------------------------------------------------------- |
| **PostgreSQL dibanding MySQL**            | Tipe ENUM, JSONB, konkurensi lebih baik, ACID lebih kuat       |
| **Flyway dibanding Liquibase**            | SQL-first (tanpa XML), lebih sederhana untuk tim               |
| **JWT dibanding Session**                 | Stateless, tanpa penyimpanan sesi server, ramah SPA            |
| **MapStruct dibanding mapping manual**    | Waktu kompilasi, tanpa refleksi, aman tipe                     |
| **HikariCP dibanding Tomcat/DBCP2**       | Connection pool tercepat, default Spring Boot                  |
| **Soft delete** dibanding DELETE fisik    | Data dapat dipulihkan, kepatuhan audit                         |
| **Inventori sebagai snapshot + log**      | Pembacaan cepat (status terkini) + riwayat lengkap (movements) |
| **Gradle Kotlin DSL** dibanding Maven XML | Aman tipe, ringkas, dukungan IDE lebih baik                    |

---

> **Dibangun dengan**: Spring Boot 3.4 · Java 21 · PostgreSQL 16 · React 18 · Tailwind CSS 4 · HikariCP · Flyway
> **Dokumentasi API**: http://localhost:8080/swagger-ui.html
> **Lisensi**: MIT
