export const API_CONFIG = {
  // Use Next.js API route as proxy to avoid CORS issues
  // The proxy will forward requests to the backend at http://localhost:8080
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "",

  // API endpoint for sensor data (Next.js API route that proxies to backend)
  DATA_ENDPOINT: process.env.NEXT_PUBLIC_API_DATA_ENDPOINT || "/api/data",

  // API endpoint for curated/static test datasets
  CURATED_ENDPOINT:
    process.env.NEXT_PUBLIC_API_CURATED_ENDPOINT || "/api/curated",

  // Polling interval in milliseconds (default: 5 seconds)
  POLL_INTERVAL: parseInt(process.env.NEXT_PUBLIC_POLL_INTERVAL || "2000"),
} as const;
