# Divine Bhakti — Admin Panel Architecture Specification

## 1. Overview
Production-ready Admin Panel for the **Divine Bhakti** Flutter Android application, enabling authenticated administrators to manage devotional wallpapers, ringtones, and categories with MongoDB Atlas persistence and Cloudinary media storage.

## 2. Theme & Visual Language
- **Primary Background**: `#1A0B26` (Deep Sacred Purple)
- **Secondary Surface**: `#311646` (Royal Plum)
- **Gold Accent**: `#E9A832`
- **Light Gold Highlight**: `#FEDB7A`
- **Warm Saffron/Orange Accent**: `#F6A23B`
- **Primary Text**: `#FFFFFF`
- **Style**: Modern spiritual-tech SaaS dashboard with radial purple-gold aura gradients, subtle glassmorphic panels (`1px` warm gold borders), elevated typography (`Plus Jakarta Sans` + `Cinzel` display accent), crisp SVG brand emblem, and accessible dark-surface contrast.

## 3. Monorepo Structure
- `frontend/` — React 18+, Vite, Tailwind CSS, React Router v6, Axios, Lucide Icons
- `backend/` — Node.js, Express.js, Mongoose (MongoDB Atlas), JWT, bcryptjs, Multer, Cloudinary

## 4. Database Schemas (Mongoose)
- `Admin`: `name`, `email` (unique lowercase), `password` (bcrypt hashed, `select: false`), `role` (`admin` / `superadmin`), `createdAt`
- `Category`: `name`, `type` (`wallpaper` | `ringtone`), unique compound index `(name, type)`, `createdAt`
- `Wallpaper`: `title`, `imageUrl`, `thumbnailUrl`, `imagePublicId`, `thumbnailPublicId`, `category`, `description`, `tags` (`[String]`), `isFeatured` (`Boolean`), `isActive` (`Boolean`), `createdAt`
- `Ringtone`: `title`, `audioUrl`, `audioPublicId`, `coverImage`, `coverPublicId`, `category`, `description`, `duration`, `isFeatured` (`Boolean`), `isActive` (`Boolean`), `createdAt`

## 5. REST API Contract (`/api/admin/*`)
- `POST /api/admin/login` — Email/password login -> JWT token + admin profile
- `GET /api/admin/profile` — Verify token & get logged-in admin profile
- `PUT /api/admin/profile` — Update admin name / change password
- `GET /api/admin/dashboard` — Totals, active counts, category stats, recent wallpapers & ringtones
- `POST /api/admin/wallpapers` — Multipart upload (image + auto Cloudinary thumbnail transform), metadata
- `GET /api/admin/wallpapers` — Paginated, searchable, filterable list (`category`, `status`, `featured`, `search`, `page`, `limit`)
- `GET /api/admin/wallpapers/:id` — Single wallpaper details
- `PUT /api/admin/wallpapers/:id` — Update metadata/image/status/featured
- `DELETE /api/admin/wallpapers/:id` — Delete DB record & Cloudinary assets
- `POST /api/admin/ringtones` — Multipart upload (`audio` + optional `coverImage`) to Cloudinary (`resource_type: video` for audio)
- `GET /api/admin/ringtones` — Paginated, searchable, filterable list
- `GET /api/admin/ringtones/:id` — Single ringtone details
- `PUT /api/admin/ringtones/:id` — Update metadata/audio/cover/status/featured
- `DELETE /api/admin/ringtones/:id` — Delete DB record & Cloudinary assets
- `POST /api/admin/categories` — Create category (`name`, `type`)
- `GET /api/admin/categories` — List categories (filterable by `type`) with item usage counts
- `PUT /api/admin/categories/:id` — Rename category (and sync references)
- `DELETE /api/admin/categories/:id` — Delete category safely

## 6. Security & Validation
- JWT Bearer token validation on every `/api/admin/*` route except `/login`
- Strict Multer MIME & extension allowlists + max file size limits (10 MB image, 20 MB audio)
- Helmet security headers, CORS origin configuration, rate limiting on `/api/admin/login`
- Cloudinary credentials remain strictly server-side
- Centralized error handler returning clean JSON error payloads
