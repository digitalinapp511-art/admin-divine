# Divine Bhakti — Premium Admin Panel (Frontend UI)

A production-ready React Admin Panel UI for the **Divine Bhakti** Flutter Android application, designed with a deep purple & sacred gold spiritual-tech theme (`#1A0B26`, `#311646`, `#E9A832`, `#FEDB7A`, `#F6A23B`, `#FFFFFF`).

---

## Tech Stack

- **React.js** + **Vite**
- **Tailwind CSS**
- **React Router** (`react-router-dom`)
- **Axios** (with JWT Bearer interceptor & automatic 401 handling)
- **Lucide React** icons

---

## Project Structure

```text
admin-divine/
├── .env.example                    # Frontend environment variable reference
├── README.md                       # Setup & API integration guide
└── frontend/
    ├── .env                        # Active environment config (Preview Mode enabled)
    ├── .env.example                # Template for live backend API connection
    ├── API_CONNECTION_GUIDE.md     # Endpoint contract for external backend API
    ├── package.json
    └── src/
        ├── components/             # Layout, Dashboard, Wallpaper & Ringtone UI components
        ├── context/                # AuthContext & ToastContext
        ├── pages/                  # Login, Dashboard, Wallpapers, Ringtones, Categories, Settings
        ├── services/               # Axios REST client + Standalone UI Preview store
        └── utils/                  # File validators & formatters
```

---

## Running the UI (Standalone Preview Mode)

The UI currently includes `VITE_USE_MOCK_API=true` in `frontend/.env` so you can run and test every screen without needing a backend server:

```powershell
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`**, click **Fill Demo**, and sign in to explore:
- **Dashboard**: Summary stat cards, quick upload modals, and recently added wallpapers/ringtones
- **Wallpapers**: Table & gallery grid views, live thumbnail preview before upload, search, filters, pagination, status toggle, and delete confirmation
- **Ringtones**: Audio preview player before upload, persistent bottom audio player bar, cover art preview, search, filters, and status toggle
- **Categories**: Tabbed management for Wallpaper & Ringtone categories
- **Settings**: Admin profile, password update form, and API overview

---

## Connecting Your Live / Friend's Backend API

1. Open `frontend/.env` and update:
   ```env
   VITE_API_URL=https://your-backend-api-url.com/api
   VITE_USE_MOCK_API=false
   ```
2. Restart `npm run dev`.
3. See [frontend/API_CONNECTION_GUIDE.md](file:///c:/Users/Asus/OneDrive/Desktop/admin-divine/frontend/API_CONNECTION_GUIDE.md) for the exact request/response formats handled in `frontend/src/services/`.

---

## Production Build

```powershell
cd frontend
npm run build
```
