import axios from 'axios'

/**
 * Shared Axios instance for the Rust/Axum backend.
 * Set VITE_API_BASE_URL in .env once the API exists
 * (e.g. https://api.example.com). Defaults to "/api" so a Vercel rewrite
 * can proxy to the backend in production.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})
