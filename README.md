# ForReal Apartment Map

## 1. Overview

ForReal Apartment Map is an interactive map application for browsing apartment properties and their individual units across Massachusetts. Users can pan and zoom the map to view properties within the current viewport, search by keyword to filter by city, address, or zip code, and click a marker to view unit-level details (bedrooms, bathrooms, rent, availability) for a given property.

The project is split into a Django REST API backend and a React map frontend.

## 2. Tech Stack

**Backend:**
- Django
- Django REST Framework (DRF)
- PostgreSQL

**Frontend:**
- React
- Vite
- TypeScript
- Tailwind CSS
- Leaflet / react-leaflet
- react-leaflet-cluster

## 3. Project Structure

```
ForReal-Apartment-Map/
├── backend/
│   ├── apartments/
│   │   ├── management/commands/
│   │   │   └── seed_units.py
│   │   ├── models.py              
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── views.py
│   ├── config/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    └── src/
        ├── api/
        │   └── apartments.ts             # API request functions
        ├── components/
        │   ├── MapView.tsx               # Main map component
        │   ├── SearchBar.tsx             # Debounced search input
        │   ├── UnitPopup.tsx             # Property/unit detail popup
        │   ├── ViewportUpdater.tsx       # Syncs boundingBox with map viewport
        │   ├── CenterCoordinates.tsx     # Displays current map center
        │   └── TruncationBanner.tsx      # Truncation banner used when truncated results are shown on the map
        ├── hooks/
        │   ├── useProperties.ts          # Fetches properties for a bounding box + search query
        │   └── useUserLocation.ts        # Get user location
        └── types/
            └── apartments.ts             # Shared TypeScript types
```

## 4. Running Locally

### Prerequisites

Set up a **PostgreSQL** database beforehand (this project does not use SQLite), and have the database name, user, password, host, and port ready to fill into `.env`.

### Backend

1. Navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:

   ```bash
   python -m venv .venv

   # Windows
   .venv\Scripts\activate

   # macOS/Linux
   source .venv/bin/activate
   ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables:

   ```bash
   cp .env.example .env
   ```

   Fill in your PostgreSQL connection details (database name, user, password, host, port) in `.env`.

5. Run migrations:

   ```bash
   python manage.py migrate
   ```

6. Seed sample data:

   ```bash
   # Generate 1,000,000 data by default
   python manage.py seed_units
   ```
   ```bash
   python manage.py seed_units --num-properties 1000 --num-units-per-property 5
   ```

   Parameters:
   - `--num-properties`: number of properties to generate (default 200000)
   - `--num-units-per-property`: units generated per property (default 5)
   - `--property-batch-size` / `--unit-batch-size`: batch sizes for bulk creates

7. Start the development server:

   ```bash
   python manage.py runserver
   ```

   API available at `http://localhost:8000/api/`.

### Frontend

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Available at `http://localhost:5173`.

### Running Both

Run backend and frontend in two separate terminals. The frontend will request data from `http://localhost:8000/api/`.

## 5. API Reference

### `GET /api/properties/`

Returns properties within the current bounding box, optionally filtered by a search keyword.

**Query parameters:**

| Parameter | Description |
|---|---|
| `min_lat`, `max_lat`, `min_lon`, `max_lon` | Map viewport bounds; all four must be provided together for the bounding box filter to apply |
| `search` | Keyword matched (case-insensitive) against `city`, `address`, or `zip_code`, matches any of the three |

**Response shape:**

```json
{
  "total": 1243,
  "results": [
    { "id": 96, "lat": 42.4369968, "lon": -70.7775297 }
  ]
}
```

`total` is the full match count (not capped), `results` contains up to 500 properties, which the frontend uses to show a truncation banner when applicable.

### `GET /api/properties/{id}/`

Returns full detail for a single property, including all of its units.

**Response shape:**

```json
{
  "id": 96,
  "address": "313 Main Rd",
  "city": "Waltham",
  "state": "MA",
  "zip_code": "02451",
  "lat": 42.4369968,
  "lon": -70.7775297,
  "units": [
    {
      "id": 431,
      "unit_number": "1",
      "bedrooms": 3,
      "bathrooms": 2,
      "square_feet": 1652,
      "rent": 1212.71,
      "available": true
    }
  ]
}
```
