# Connecting Divine Bhakti UI to Your Friend's Backend API

Right now the frontend runs in **Standalone UI Preview Mode** (`VITE_USE_MOCK_API=true` in `frontend/.env`) so you can use and review the complete UI without running any backend or database.

## How to Connect Your Friend's Live API

1. Open `frontend/.env` and update:
   ```env
   VITE_API_URL=https://your-friends-api-domain.com/api
   VITE_USE_MOCK_API=false
   ```
2. Restart the frontend dev server (`npm run dev`).

## Expected API Endpoints Used by the UI

All API calls are cleanly isolated inside `frontend/src/services/`:
- `authService.js`:
  - `POST /admin/login` (`{ email, password, rememberMe }`) → expects `{ token, admin }`
  - `GET /admin/profile` → expects `{ admin }`
  - `PUT /admin/profile` (`{ name }` or `{ currentPassword, newPassword }`)
- `dashboardService.js`:
  - `GET /admin/dashboard` → expects `{ stats, categories, recentWallpapers, recentRingtones }`
- `wallpaperService.js`:
  - `GET /admin/wallpapers` (query: `page, limit, search, category, status, featured`)
  - `GET /admin/wallpapers/:id`
  - `POST /admin/wallpapers` (`multipart/form-data`: `title, category, description, tags, isActive, isFeatured, image`)
  - `PUT /admin/wallpapers/:id`
  - `DELETE /admin/wallpapers/:id`
- `ringtoneService.js`:
  - `GET /admin/ringtones` (query: `page, limit, search, category, status, featured`)
  - `GET /admin/ringtones/:id`
  - `POST /admin/ringtones` (`multipart/form-data`: `title, category, description, duration, isActive, isFeatured, audio, coverImage`)
  - `PUT /admin/ringtones/:id`
  - `DELETE /admin/ringtones/:id`
- `categoryService.js`:
  - `GET /admin/categories` (optional `?type=wallpaper|ringtone`)
  - `POST /admin/categories` (`{ name, type }`)
  - `PUT /admin/categories/:id` (`{ name, type }`)
  - `DELETE /admin/categories/:id`

If your friend's backend uses slightly different route names or field names, you only need to adjust the corresponding file in `frontend/src/services/` — no UI page changes are required.
