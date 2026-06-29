/**
 * Base URL for the Django API (includes /api/v1).
 * Override with NEXT_PUBLIC_API_BASE_URL in .env.local
 */
export const API_BASE =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_BASE_URL
    ? process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, '')
    : 'https://api-mara-schools.netsight.co.ke/api/v1'
// : 'https://api-mara-schools.netsight.co.ke/api/v1'
// : 'http://localhost:8000/api/v1';
