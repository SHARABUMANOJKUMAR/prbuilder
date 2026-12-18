// Lightweight sliding-window per-IP rate limiter for Vercel Serverless Functions
const ipBuckets = new Map()

export function checkRateLimit(req, { windowMs = 60_000, maxRequests = 30 } = {}) {
  const forwarded = req.headers?.['x-forwarded-for']
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null) ||
    req.socket?.remoteAddress ||
    'unknown'

  const now = Date.now()
  const cutoff = now - windowMs
  const timestamps = (ipBuckets.get(ip) || []).filter((t) => t > cutoff)

  if (timestamps.length >= maxRequests) {
    ipBuckets.set(ip, timestamps)
    return { allowed: false, remaining: 0 }
  }

  timestamps.push(now)
  ipBuckets.set(ip, timestamps)

  // Prevent unbounded memory growth across long-lived warm instances
  if (ipBuckets.size > 10_000) {
    const oldestKey = ipBuckets.keys().next().value
    if (oldestKey) ipBuckets.delete(oldestKey)
  }

  return { allowed: true, remaining: maxRequests - timestamps.length }
}
