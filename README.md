# Tokoku

Backend POS multi-usaha (retail, F&B, jasa, rental) berdasarkan ERD "POS Multi-Usaha (revisi)".
Tech stack dan struktur kode mengikuti sipadu `perkuliahan-service`.

## Tech Stack

- NestJS 9 (REST, URI versioning `/v1/...`)
- Prisma 4.14 + PostgreSQL
- CASL (`@casl/ability` + `@casl/prisma`) untuk otorisasi berbasis data
- class-validator / class-transformer untuk validasi DTO dan filter query ala Prisma
- Redis (cache-manager + ioredis) untuk cache konteks otorisasi user
- nestjs-cls untuk transaksi Prisma lintas service (`$persistentTransaction`)
- Luxon untuk zona waktu (default `Asia/Jakarta`)
- JWT (`@nestjs/jwt`) + bcryptjs untuk login, karena ERD menyimpan `password_hash`

## Menjalankan

```bash
cp .env.example .env
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run start:dev
```

Atau dengan Docker (API + PostgreSQL + Redis):

```bash
cp .env.example .env
docker compose up --build
```

Catatan: compose memakai port 5432 dan 6379. Hentikan PostgreSQL/Redis lokal atau ubah port jika bentrok.

### Akun demo (dari seeder)

| Email | Password | Peran |
| --- | --- | --- |
| admin@tokoku.test | password123 | Super Admin (akses penuh ke seluruh sistem) |
| owner@tokoku.test | password123 | Pemilik usaha "Tokoku Demo" (minimarket) |
| kasir@tokoku.test | password123 | Anggota cabang pertama dengan role Kasir |

## Autentikasi dan Otorisasi

1. `POST /v1/auth/register` atau `POST /v1/auth/login` mengembalikan `accessToken`.
2. Kirim `Authorization: Bearer <token>` di setiap request lain.
3. `AuthMiddleware` memuat konteks user (usaha yang dimiliki, keanggotaan cabang, permission role) dari database, di-cache di Redis (`AUTH_CACHE_TTL_MS`), lalu membangun ability CASL.

Aturan akses:

Semua peran tersimpan di tabel `role`, dibedakan lewat kolom `type`:

- **Super Admin** (`type = SUPER_ADMIN`, tanpa `business_id`) dipasang ke user lewat `users.system_role_id`. Permission-nya `all:MANAGE`, berlaku di seluruh usaha.
- **Pemilik** (`type = OWNER`) dibuat otomatis satu per usaha saat usaha dibuat, dan berlaku untuk user di `business.owner_id`. Permission-nya `MANAGE` atas semua subject di usaha tersebut.
- Kedua peran sistem di atas dikelola oleh aplikasi dan seeder, tidak bisa diubah, dihapus, atau dipasang ke anggota cabang lewat API.
- Peran buatan usaha (`type = CUSTOM`, misalnya Kasir) dipasang ke anggota cabang lewat `store_member`.
- **Anggota cabang** (`store_member`) mendapat izin sesuai `permission` milik role-nya, dibatasi pada cabang tempat dia bergabung. `permission.resource` berisi nama subject, misalnya `Sale`, `Product`, `Booking` (daftar lengkap di `src/casl/types/subject.type.ts`), dan `permission.action` salah satu dari `MANAGE`, `CREATE`, `READ`, `UPDATE`, `DELETE`.
- Data level usaha (Product, Category, Customer, Role) dibatasi `business_id`, data level cabang (Sale, Stock, Booking, dst.) dibatasi `store_id`.
- Cache otorisasi otomatis dibersihkan saat usaha/cabang dibuat, keanggotaan berubah, atau permission role diubah.

## Endpoint

Semua endpoint diawali `/v1`. Endpoint list mendukung pagination (`page`, `perPage`), sorting (`orderBy`), dan filter gaya Prisma, sama seperti sipadu, contoh: `GET /v1/product?name[contains]=kopi&name[mode]=insensitive&type=GOODS`.

| Resource | Endpoint |
| --- | --- |
| Auth | `POST auth/register`, `POST auth/login` |
| User | `GET user/me`, `PATCH user/me`, `PATCH user/me/password` |
| Business, Store, Role, Permission, StoreMember, Category, Product, Customer, ServiceProvider, ProviderSchedule, BookingResource | CRUD standar: `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Stock | `GET /`, `GET /low-stock`, `GET /:id`, `POST /`, `PATCH /:id` (min_quantity), `POST /:id/adjustment` |
| StockMovement | `GET /`, `GET /:id` (hanya baca, tercatat otomatis) |
| Sale | `GET /`, `GET /:id`, `POST /` (item + pembayaran sekaligus), `POST /:id/void` |
| Payment | `GET /`, `GET /:id`, `POST /` (cicilan / pelunasan transaksi PENDING) |
| Booking | `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `PATCH /:id/status` |

## Aturan Bisnis Utama

- **Penjualan**: harga default dari produk (atau `price_override` resource booking jika item terhubung ke booking). `total = subtotal - discount + tax`. Nomor invoice `INV/yyyyMMdd/<kode cabang>/<urutan>`. Status `PAID` bila total pembayaran sudah menutup total, selain itu `PENDING`.
- **Pembayaran CASH** menghitung `change_amount` dari `amount_received`. Metode lain selalu `amount_received = amount`. Pembayaran tidak boleh melebihi sisa tagihan.
- **Stok** hanya berlaku jika `business.enable_stock` aktif dan produk `GOODS` dengan `track_stock`. Penjualan mengurangi stok (movement `SALE`), void mengembalikannya (`SALE_VOID`). Stok tidak pernah minus. `stock_movement.quantity` bertanda: positif masuk, negatif keluar.
- **Booking** hanya bisa dipakai jika `business.enable_booking` aktif. Sistem mengecek kapasitas resource pada rentang waktu yang sama, dan untuk resource `PERSON` mengecek jadwal penyedia jasa (`provider_schedule.day_of_week`: 0 = Minggu ... 6 = Sabtu, jam `HH:mm`). `end_at` otomatis dihitung dari `duration_override` atau `duration_minutes` produk bila tidak diisi. DP dan tagihan bulanan ditagih lewat `sale_item.booking_id`.
- **Produk** dihapus secara soft delete (`deleted_at`).

## Penyesuaian terhadap ERD

- Semua `id` memakai UUID (`gen_random_uuid()`), plus kolom `created_at` / `updated_at` di setiap tabel seperti konvensi sipadu.
- `product.sku` unik per usaha (`business_id + sku`), bukan global, agar dua usaha bisa memakai SKU yang sama.
- Tambahan unique constraint: `role(business_id, name)`, `category(business_id, name)`, `permission(role_id, resource, action)`, `store_member(user_id, store_id)`, `stock(store_id, product_id)`, `service_provider(store_id, user_id)`.
- Nilai enum yang tidak dirinci di ERD ditentukan di `prisma/schema.prisma` (bagian `enum`).

## Frontend

Frontend ada di folder saudara `../tokoku-web` (Next.js 16 + Mantine 9, stack sama dengan `web-application`). Backend sudah mengizinkan CORS dari origin mana pun, jadi cukup set `NEXT_PUBLIC_BACKEND_HOST=http://localhost:3001` di `.env` frontend lalu jalankan `npm run dev` (port 3000). Detail ada di `../tokoku-web/README.md`.
