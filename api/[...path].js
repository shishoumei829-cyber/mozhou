import { routeApi } from '../lib/api-router.mjs'

/**
 * Vercel catch-all: /api/*
 */
export default async function handler(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  await routeApi(req, res, url.pathname, req.method || 'GET')
}
