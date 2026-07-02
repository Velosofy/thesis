# Sensor Dashboard

A real-time dashboard for monitoring CO (Carbon Monoxide) levels and vibration detection with support for missing data visualization and imputation.

## Features

- **Real-time monitoring**: Updates every 1 second (configurable)
- **Dual sensor support**: Displays CO levels (ppm) and vibration detection (binary)
- **Missing data handling**: Visual distinction for imputed vs actual data points
- **Time Range Selection**: View data from 1 minute to 24 hours
- **Data Quality Metrics**: Shows completeness percentages and missing data counts
- **Responsive Design**: Works on desktop and mobile devices

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **View dashboard**: Open [http://localhost:3001](http://localhost:3001)

## API Configuration

The dashboard uses a **proxy architecture** to avoid CORS issues:

```
Frontend → Next.js API Proxy → Backend Server
```

### Environment Variables (Recommended)
Create a `.env.local` file:
```env
# Backend server URL (where your SpringBoot/Express server is running)
BACKEND_API_URL=http://localhost:8080

# Optional: Polling interval for real-time updates (milliseconds)
NEXT_PUBLIC_POLL_INTERVAL=5000
```

### Configuration Examples
- **Local development**: `BACKEND_API_URL=http://localhost:8080`
- **Production**: `BACKEND_API_URL=https://esp.velosofy.dev` 
- **Local network**: `BACKEND_API_URL=http://192.168.1.100:8080`

### How It Works
1. Frontend always calls `/api/data` (Next.js API route)
2. Next.js proxy forwards requests to `${BACKEND_API_URL}/api/data`
3. No CORS configuration needed on your backend

## Expected API Data Format

Your SpringBoot API should return:

```json
[
  {
    "id": "sensor-1640995200000-1",
    "timestamp": 1640995200000,
    "co": {
      "actual": 23.5,
      "imputed": null
    },
    "vibration": {
      "actual": 1,
      "imputed": null
    }
  }
]
```

### API Endpoint Format
```
GET /api/sensor-data?start=1640995200000&end=1640995260000
```

### Data Logic Rules

The dashboard interprets the data structure as follows:

- **Normal data**: Only `actual` field is present, `imputed` is `null`
  ```json
  { "actual": 23.5, "imputed": null }
  ```
  Chart shows normal line with no visual indicators.

- **Simulated missing data**: Both `actual` and `imputed` are present
  ```json
  { "actual": 23.5, "imputed": 24.1 }
  ```
  Chart uses `imputed` value for line continuity, shows small colored dot indicator. Tooltip displays both values and indicates "Simulation".

- **No simulation**: Only `imputed` field is present, `actual` is `null`  
  ```json
  { "actual": null, "imputed": 24.1 }
  ```
  Chart uses `imputed` value, shows small colored dot indicator. Tooltip indicates "No simulation".

- **Complete data absence**: Both `actual` and `imputed` are `null`
  ```json
  { "actual": null, "imputed": null }
  ```
  Chart creates a gap in the line, shows large red dot indicator. Tooltip indicates "No Data Available".

## Chart Features

- **Solid lines**: Actual sensor data
- **Dashed lines**: Imputed/missing data
- **Colors**: Blue (CO), Orange (CO imputed), Green (Vibration), Red (Vibration imputed)
- **Dual Y-axes**: CO (ppm) on left, Vibration (0/1) on right

## Development

**Type checking**: `npx tsc --noEmit`  
**Linting**: `npm run lint`  
**Build**: `npm run build`

## Mock Data

When API is unavailable, the dashboard shows realistic mock data for development.
