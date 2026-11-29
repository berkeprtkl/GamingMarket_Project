# GamingMarket — Modern Full-Stack E-Commerce Platform

**GamingMarket**, oyuncu donanımları, bilgisayar bileşenleri, çevre birimleri ve hazır sistemler için geliştirilmiş modern, güvenli ve çok dilli (**TR / EN**) bir tam yığın (full-stack) e-ticaret uygulamasıdır.

---

## Teknoloji Yığını

| Katman | Teknolojiler |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 3.1.4, Spring Web, Spring Data JPA, Spring Security, JWT (`jjwt 0.12.5`), Bean Validation, Springdoc OpenAPI (Swagger) |
| **Frontend** | React 18, Vite 5, Material UI v5, React Router v7, Axios |
| **Veritabanı** | PostgreSQL (`ecommdb`) |
| **Güvenlik** | Stateless JWT Auth, BCrypt parola hashleme, 5 hatalı denemede 15 dk hesap kilitleme, 3 aşamalı Admin Portal girişi, rol bazlı yetkilendirme (`USER` / `ADMIN`), PII maskeleme |

---

## Sistem Mimarisi

Proje **katmanlı (layered) REST mimarisi** ve **istemci-sunucu ayrımı** üzerine kurulmuştur:

```text
GamingMarket_FinalProject/
├── SourceCode/
│   ├── backend/                     # Spring Boot REST API (Port: 8080)
│   │   ├── src/main/java/com/example/ecomm/
│   │   │   ├── config/              # SecurityConfig, CorsConfig, DataInitializer
│   │   │   ├── security/            # JwtService, JwtAuthenticationFilter
│   │   │   ├── controller/          # Product, Auth, Wishlist, Review, Order, Support, Admin
│   │   │   ├── service/             # İş mantığı, @Transactional stok & sipariş yönetimi
│   │   │   ├── repository/          # Spring Data JPA + JpaSpecificationExecutor
│   │   │   ├── model/               # Product, User, Order, OrderItem, Coupon, WishlistItem, Review, SupportTicket
│   │   │   ├── dto/                 # Request/Response Record DTO'ları ve PageResponse
│   │   │   └── exception/           # BusinessException, ApiError, GlobalExceptionHandler
│   │   └── src/main/resources/      # application.properties (ortam değişkenli)
│   ├── frontend/                    # React + Vite + MUI SPA (Port: 5173)
│   │   └── src/
│   │       ├── api/                 # Tekil Axios istemcisi + JWT Bearer interceptor
│   │       ├── services/            # product, auth, wishlist, review, order, support, admin
│   │       ├── context/             # ThemeContext (Dark/Light), LanguageContext (TR/EN), Auth, Cart, Wishlist, Search
│   │       ├── i18n/                # Merkezi TR / EN çeviri sözlüğü
│   │       ├── utils/               # pcCompatibility.js (PC Builder motoru), errorMessages.js
│   │       ├── components/          # Header, Footer, ProductCard, ProductReviews, PasswordField, Skeleton
│   │       └── pages/               # Home, Category, ProductDetail, Cart, Checkout, Orders, PcBuilder,
│   │                                # Login, Register, ForgotPassword, Profile, Wishlist, AdminLogin, AdminDashboard
│   └── database/                    # PostgreSQL yedek dosyası
└── README.md
```

### Mimari İlkeler
- **Backend Katman Ayrımı:** `Controller → Service → Repository → PostgreSQL`. Veritabanı varlıkları doğrudan dışarı açılmaz; tüm yanıtlar `DTO` katmanından geçer.
- **Merkezi Hata Yönetimi:** `GlobalExceptionHandler`, tüm iş ve doğrulama hatalarını makine tarafından okunabilir hata kodlarıyla (`ACCOUNT_LOCKED`, `INVALID_CREDENTIALS`, `ORDER_CANNOT_BE_CANCELLED_SHIPPED` vb.) döner; frontend bu kodları aktif site diline (TR/EN) çevirir.
- **Bağımsız Admin Arayüzü:** `/admin` ve `/gm-portal/login` rotaları mağaza `Header`/`Footer` bileşenlerinden tamamen izole edilmiştir; normal kullanıcı giriş ekranından admin girişi engellenir.

---

## Öne Çıkan Özellikler

### 1. Mağaza & Ürün Keşfi
- **Modern Gaming UI:** Varsayılan Koyu (Dark) tema + Light geçişi, mobil Drawer menü, Hero Banner, Kategori Vitrini, Skeleton yükleme ekranları ve 404 sayfası.
- **Çok Dilli Destek:** Tek tıkla tüm arayüz, bildirimler ve hata mesajlarında **TR / EN** geçişi.
- **Sunucu Taraflı Arama, Filtreleme & Sayfalama:** `JpaSpecificationExecutor` ile metin araması, kategori/alt kategori, marka, fiyat aralığı, stok durumu, sıralama ve sayfalama.

### 2. Kullanıcı Hesabı & Güvenlik
- **Kayıt, Giriş & Şifremi Unuttum:** E-posta/telefon format doğrulaması, göz ikonlu şifre göster/gizle alanları ve simüle edilmiş şifre sıfırlama akışı.
- **Hesap Kilitleme:** 5 kez yanlış şifre girildiğinde hesap 15 dakika boyunca kilitlenir; süre dolmadan doğru şifre girilse dahi giriş engellenir.
- **Güvenli Profil Düzenleme:** Ad-soyad, e-posta, telefon, adres ve şifre değişikliği (yeni şifre + 2. kez onay) yapılabilir; her değişiklikte mevcut şifre doğrulaması istenir.
- **Favoriler & Değerlendirmeler:** Ürün bazlı favori listesi (Wishlist) ve yıldızlı kullanıcı yorumları.

### 3. Gerçek Sipariş, Kupon, Takip & İptal
- **Transactional Sipariş Oluşturma:** Ürün fiyatları sunucuda doğrulanır, stok atomik olarak düşülür, `2.500 ₺` üzeri ücretsiz kargo ve kupon indirimi hesaplanır.
- **Sipariş Geçmişi & Takip (`/orders`):** Herkese açık sipariş no sorgulamada kişisel veriler (PII) maskelenir; `Ödeme Alındı` / `Hazırlanıyor` aşamasındaki siparişler neden belirtilerek iptal edilebilir (stok iade edilir). Kargoya verilmiş siparişlerde iptal kapatılır ve iade bilgisi sunulur.
- **Destek Talepleri (`/support`):** Müşteri talepleri `SUP-XXXXXX` koduyla veritabanına kaydedilir.

### 4. PC Toplama Sihirbazı (`/pc-builder`)
- **Donanım Uyumluluk Motoru:** CPU ↔ Anakart soket (`AM4`/`AM5`/`LGA1700`), Anakart ↔ RAM (`DDR4`/`DDR5`), kasa form faktörü ve canlı PSU Watt hesabı.
- **Akıllı Bütçe & Amaç Önerici:** Hedef bütçe ve kullanım amacına (*Espor*, *2K/4K Oyun*, *Yayın & Üretkenlik*) göre stoktaki uyumlu parçalardan tek tıkla sistem kurar ve tüm parçaları sepete aktarır.

### 5. İzole Yönetim Konsolu (`/gm-portal/login` → `/admin`)
- **3 Aşamalı Giriş:** Yönetici e-posta + şifre + sunucu taraflı Güvenlik Anahtarı (`ADMIN_ACCESS_KEY`).
- **Yönetim Modülleri:** KPI özet kartları, kritik stok uyarıları, Ürün/Stok CRUD, Sipariş durumu güncelleme (iptal nedenleriyle birlikte) ve Destek talebi yönetimi.

---

## Temel API Uç Noktaları

| Metod & Yol | Erişim | Açıklama |
| :--- | :--- | :--- |
| `GET /api/products/search`, `/brands`, `/{id}` | Herkese Açık | Filtreleme, sıralama, sayfalama ve ürün detay |
| `POST /api/auth/register`, `/login`, `/forgot-password` | Herkese Açık | Müşteri kayıt, giriş ve şifre sıfırlama simülasyonu |
| `POST /api/auth/admin-login` | Herkese Açık | 3 aşamalı yönetici portal girişi |
| `GET/PUT /api/auth/me` | `USER` / `ADMIN` | Profil görüntüleme ve şifre onaylı güncelleme |
| `GET/POST/DELETE /api/wishlist` | `USER` / `ADMIN` | Favori ürün yönetimi |
| `GET/POST /api/products/{id}/reviews` | GET Açık / POST Auth | Ürün puanlama ve yorumlar |
| `POST /api/orders`, `GET /api/orders/track/{no}` | Herkese Açık | Sipariş oluşturma ve maskeli kargo takibi |
| `GET /api/orders/my`, `POST /api/orders/{id}/cancel` | `USER` / `ADMIN` | Sipariş geçmişi ve nedenli iptal |
| `GET /api/coupons/validate`, `POST /api/support` | Herkese Açık | Kupon doğrulama ve destek talebi kaydı |
| `/api/admin/**` (`stats`, `products`, `orders`, `tickets`) | Yalnızca `ADMIN` | Yönetim konsolu CRUD ve durum güncelleme |

---

## Kurulum ve Çalıştırma

### 1. Veritabanı (PostgreSQL)
1. PostgreSQL üzerinde `ecommdb` veritabanını oluşturun ve `SourceCode/database/gamingmarket_db_backup.sql` yedeğini geri yükleyin.
2. Yeni tablolar (`users`, `orders`, `order_items`, `coupons`, `wishlist_items`, `reviews`, `support_tickets`) uygulama açılışında Hibernate (`ddl-auto=update`) ile otomatik oluşturulur.

### 2. Backend (Spring Boot)
```powershell
cd SourceCode/backend
$env:DB_PASSWORD="your_postgres_password"
mvn spring-boot:run
```
- API Adresi: `http://localhost:8080` · Swagger UI: `http://localhost:8080/swagger-ui.html`
- Opsiyonel ortam değişkenleri: `DB_URL`, `DB_USERNAME`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_ACCESS_KEY`, `CORS_ALLOWED_ORIGINS` (bkz. `SourceCode/backend/.env.example`).

### 3. Frontend (React + Vite)
```powershell
cd SourceCode/frontend
npm install
npm run dev
```
- Mağaza: `http://localhost:5173` · PC Topla: `http://localhost:5173/pc-builder`

### Varsayılan Test Bilgileri
- **Admin Portalı (`/gm-portal/login`):** `admin@gamingmarket.com` / `Admin123!` / Anahtar: `GM-ADMIN-2026`
- **Test Kuponları:** `GAMER10` (%10, min 1.000 ₺) · `WELCOME15` (%15, min 2.500 ₺)
