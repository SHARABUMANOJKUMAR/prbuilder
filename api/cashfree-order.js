// Vercel Serverless Function: /api/cashfree-order
// Authoritative Cashfree PG Order Creation with secure server-side environment credentials

import { checkRateLimit } from './_rateLimit.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const rl = checkRateLimit(req, { windowMs: 60_000, maxRequests: 20 })
  if (!rl.allowed) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please retry shortly.' })
  }

  try {
    const { productId, amountRupees, productTitle, couponCode, customerPhone, returnUrl: clientReturnUrl } = req.body || {}
    if (!productId || typeof productId !== 'string' || productId.length > 100) {
      return res.status(400).json({ error: 'Invalid or missing productId' })
    }

    let appId = process.env.CASHFREE_APP_ID || process.env.VITE_CASHFREE_APP_ID
    let secretKey = process.env.CASHFREE_SECRET_KEY

    if (!appId || !secretKey) {
      try {
        const fs = await import('node:fs')
        const path = await import('node:path')
        const envCandidates = [
          path.resolve(process.cwd(), '.env'),
          path.resolve(process.cwd(), 'kaizenq-identity', '.env'),
        ]
        for (const envPath of envCandidates) {
          if (fs.existsSync(envPath)) {
            const lines = fs.readFileSync(envPath, 'utf8').split('\n')
            for (const line of lines) {
              const m = line.match(/^([^=]+)=(.*)$/)
              if (m) {
                const k = m[1].trim()
                const v = m[2].trim()
                if (k === 'CASHFREE_APP_ID' && !appId) appId = v
                if (k === 'CASHFREE_SECRET_KEY' && !secretKey) secretKey = v
                if (k === 'VITE_CASHFREE_APP_ID' && !appId) appId = v
              }
            }
          }
        }
      } catch (e) {
        // Fall through
      }
    }

    const apiVersion = process.env.CASHFREE_API_VERSION || '2023-08-01'
    const isSandbox =
      (process.env.CASHFREE_ENV || '').toLowerCase() === 'sandbox' ||
      (secretKey && secretKey.startsWith('cfsk_ma_test_')) ||
      (appId && appId.startsWith('TEST'))

    if (!appId || !secretKey) {
      return res.status(500).json({ error: 'Cashfree credentials not configured in server environment' })
    }

    const baseUrl = isSandbox ? 'https://sandbox.cashfree.com/pg' : 'https://api.cashfree.com/pg'

    // Authoritative catalog price fallback
    const CATALOG = {
      'pro-template-modern-professional': 199.0,
      'pro-template-technical': 199.0,
      'pro-theme-creative': 299.0,
      'pro-theme-modern': 299.0,
      'custom-domain-pass': 499.0,
      'pro-all-access-pass': 999.0,
    }

    let finalAmount = (amountRupees && Number(amountRupees) > 0) ? Number(amountRupees) : (CATALOG[productId] || 199.0)

    // Apply coupon discount if provided
    if (couponCode) {
      const code = String(couponCode).toUpperCase().trim()
      if (code === 'WELCOME10') {
        finalAmount = Number((finalAmount * 0.9).toFixed(2))
      } else if (code === 'RESUME50' && String(productId).includes('template')) {
        finalAmount = Math.max(1.0, finalAmount - 50.0)
      } else if (code === 'PORTFOLIO20' && String(productId).includes('theme')) {
        finalAmount = Number((finalAmount * 0.8).toFixed(2))
      }
    }

    const orderId =
      (req.body && req.body.orderId) ||
      'ORD_PRB_' + Date.now() + '_' + Math.random().toString(16).slice(2, 8).toUpperCase()

    let phone = String(customerPhone || '9999999999').replace(/\D/g, '')
    if (phone.length < 10) phone = '9999999999'
    if (phone.length > 10) phone = phone.slice(-10)

    const customerEmail = (req.body && req.body.customerEmail) || 'customer@prbuilder.xyz'
    const customerName = (req.body && req.body.customerName) || 'PR Builder Customer'
    const customerId = (req.body && req.body.customerId) || ('cust_' + Date.now())

    let origin = 'https://www.prbuilder.xyz'
    if (req.headers) {
      if (req.headers.origin) {
        origin = req.headers.origin
      } else if (req.headers.referer) {
        try {
          origin = new URL(req.headers.referer).origin
        } catch {
          // Fall back to default
        }
      }
    }

    let returnUrl = clientReturnUrl || `${origin}/dashboard?order_id=${orderId}`
    if (returnUrl.includes('{order_id}')) {
      returnUrl = returnUrl.replace('{order_id}', orderId)
    }
    // Cashfree Production API strictly enforces HTTPS for return URLs
    if (returnUrl.startsWith('http://localhost') || returnUrl.startsWith('http://127.0.0.1')) {
      returnUrl = returnUrl.replace(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, 'https://prbuilder.xyz')
    } else if (returnUrl.startsWith('http://')) {
      returnUrl = returnUrl.replace(/^http:\/\//, 'https://')
    }

    const cfPayload = {
      order_id: orderId,
      order_amount: finalAmount,
      order_currency: 'INR',
      customer_details: {
        customer_id: customerId,
        customer_email: customerEmail,
        customer_phone: phone,
        customer_name: customerName,
      },
      order_meta: {
        return_url: returnUrl,
      },
      order_note: productTitle || 'PR Builder Pro Upgrade',
    }

    const cfRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'x-api-version': apiVersion,
        'x-client-id': appId,
        'x-client-secret': secretKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cfPayload),
    })

    const cfData = await cfRes.json()

    if (!cfRes.ok || !cfData.payment_session_id) {
      return res.status(cfRes.status || 502).json({
        error: cfData.message || 'Cashfree order creation failed',
        details: cfData,
      })
    }

    return res.status(200).json({
      orderId,
      cfOrderId: cfData.cf_order_id,
      paymentSessionId: cfData.payment_session_id,
      amountRupees: finalAmount,
      amountPaise: Math.round(finalAmount * 100),
      currency: 'INR',
      orderStatus: cfData.order_status,
      expiresAt: cfData.order_expiry_time,
    })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' })
  }
}
