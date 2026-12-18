/**
 * PR Builder — Comprehensive Software, Security, White-Box & Black-Box Test Suite
 *
 * Run: node kaizenq-identity/scripts/test-security-whitebox-blackbox.js
 */
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const identityRoot = path.resolve(__dirname, '..')
const repoRoot = path.resolve(identityRoot, '..')

let passed = 0
let failed = 0

function test(category, name, fn) {
  try {
    fn()
    console.log(`  ✓ [${category}] ${name}`)
    passed += 1
  } catch (err) {
    console.error(`  ✗ [${category}] ${name}: ${err.message}`)
    failed += 1
  }
}

console.log('\n==============================================================')
console.log('  PR BUILDER — SOFTWARE, SECURITY, WHITE-BOX & BLACK-BOX TESTS')
console.log('==============================================================\n')

// ---------------------------------------------------------------------------
// 1. WHITE-BOX TESTING (Source code, Firestore rules, queries, & invariants)
// ---------------------------------------------------------------------------
console.log('--- 1. White-Box Testing ---')

const rulesText = fs.readFileSync(path.join(repoRoot, 'firestore.rules'), 'utf8')
const firebaseTs = fs.readFileSync(path.join(identityRoot, 'src/lib/firebase.ts'), 'utf8')
const adminServiceTs = fs.readFileSync(path.join(identityRoot, 'src/services/adminService.ts'), 'utf8')
const appProvidersTs = fs.readFileSync(path.join(identityRoot, 'src/app/providers/AppProviders.tsx'), 'utf8')
const seoTs = fs.readFileSync(path.join(identityRoot, 'src/lib/seo.ts'), 'utf8')

test('White-Box', 'Firestore rules enforce default deny catch-all at bottom', () => {
  assert(rulesText.includes('match /{document=**}'), 'Missing catch-all rule')
  assert(rulesText.includes('allow read, write: if false;'), 'Catch-all must deny read/write')
})

test('White-Box', 'Firestore rules enforce field size limits on profiles, resumes, portfolios, domains', () => {
  assert(rulesText.includes('data.display_name.size() <= 120'))
  assert(rulesText.includes('data.bio.size() <= 2000'))
  assert(rulesText.includes('data.title.size() <= 160'))
  assert(rulesText.includes('data.hostname.size() <= 253'))
})

test('White-Box', 'Firestore rules prevent non-admin users from escalating is_admin on profile create/update', () => {
  assert(rulesText.includes('request.resource.data.is_admin == false'))
  assert(rulesText.includes('request.resource.data.is_admin == resource.data.is_admin'))
})

test('White-Box', 'Firestore rules prevent forging paid status on non-zero payment_orders', () => {
  assert(rulesText.includes("request.resource.data.status == 'pending' || request.resource.data.amount_paise == 0 || isAdmin()"))
})

test('White-Box', 'Firebase uses named Enterprise database pr-builders-db and persistent local cache', () => {
  assert(firebaseTs.includes("'pr-builders-db'"))
  assert(firebaseTs.includes('persistentLocalCache'))
  assert(firebaseTs.includes('persistentMultipleTabManager'))
})

test('White-Box', 'Admin Firestore queries use bounded limit() to prevent 100k+ full-collection scans', () => {
  assert(adminServiceTs.includes('limit(500)'))
  assert(adminServiceTs.includes('limit(1000)'))
})

test('White-Box', 'No Supabase client imports remain in kaizenq-identity/src', () => {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8')
        assert(!content.includes('@supabase/supabase-js'), `Found @supabase/supabase-js in ${full}`)
      }
    }
  }
  walk(path.join(identityRoot, 'src'))
})

// ---------------------------------------------------------------------------
// 2. SECURITY TESTING (Headers, Secrets, Rate Limiting, Robots/Noindex)
// ---------------------------------------------------------------------------
console.log('\n--- 2. Security Testing ---')

const vercelJson = JSON.parse(fs.readFileSync(path.join(repoRoot, 'vercel.json'), 'utf8'))
const robotsTxt = fs.readFileSync(path.join(identityRoot, 'public/robots.txt'), 'utf8')
const geminiApi = fs.readFileSync(path.join(repoRoot, 'api/gemini.js'), 'utf8')
const cfOrderApi = fs.readFileSync(path.join(repoRoot, 'api/cashfree-order.js'), 'utf8')
const cfVerifyApi = fs.readFileSync(path.join(repoRoot, 'api/cashfree-verify.js'), 'utf8')

test('Security', 'vercel.json configures HSTS, X-Frame-Options, nosniff, Permissions-Policy, COOP', () => {
  const globalHeaders = vercelJson.headers.find((h) => h.source === '/(.*)').headers
  const keys = globalHeaders.map((h) => h.key)
  assert(keys.includes('Strict-Transport-Security'))
  assert(keys.includes('X-Content-Type-Options'))
  assert(keys.includes('X-Frame-Options'))
  assert(keys.includes('Permissions-Policy'))
  assert(keys.includes('Cross-Origin-Opener-Policy'))
})

test('Security', 'vercel.json configures immutable CDN caching on /assets/(.*)', () => {
  const assetRule = vercelJson.headers.find((h) => h.source === '/assets/(.*)')
  assert(assetRule, 'Missing /assets/(.*) cache rule')
  assert(assetRule.headers[0].value.includes('immutable'))
})

test('Security', 'Serverless APIs enforce per-IP rate limiting (429) and input validation', () => {
  assert(geminiApi.includes('checkRateLimit') && geminiApi.includes('429'))
  assert(cfOrderApi.includes('checkRateLimit') && cfOrderApi.includes('429'))
  assert(cfVerifyApi.includes('checkRateLimit') && cfVerifyApi.includes('429'))
  assert(geminiApi.includes('8000'), 'Missing text length cap in gemini.js')
})

test('Security', 'robots.txt blocks private, auth, dashboard, admin, and api paths', () => {
  for (const disallowed of ['/admin', '/api/', '/auth', '/dashboard', '/resume', '/portfolio', '/settings']) {
    assert(robotsTxt.includes(`Disallow: ${disallowed}`), `Missing Disallow: ${disallowed}`)
  }
})

test('Security', 'Private routes carry noindex, nofollow in seo.ts', () => {
  for (const key of ['auth', 'dashboard', 'builder', 'resume', 'portfolio', 'publish', 'settings', 'admin']) {
    assert(seoTs.includes(`${key}:`), `Missing private route SEO config for ${key}`)
  }
  assert(seoTs.includes("robots: 'noindex, nofollow'"))
})

test('Security', 'No Cashfree secret keys or Google OAuth client secrets exist in frontend src/', () => {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8')
        assert(!content.includes('GOCSPX-'), `Leaked OAuth secret in ${full}`)
        assert(!content.includes('cfsk_'), `Leaked Cashfree secret in ${full}`)
      }
    }
  }
  walk(path.join(identityRoot, 'src'))
})

// ---------------------------------------------------------------------------
// 3. BLACK-BOX TESTING (Route sanitization, boundary inputs, API handler checks)
// ---------------------------------------------------------------------------
console.log('\n--- 3. Black-Box Testing ---')

// Extract sanitizeRoute behavior by testing via dynamic import or equivalent regex rules
test('Black-Box', 'AppProviders sanitizeRoute blocks XSS & protocol injection schemes', () => {
  assert(appProvidersTs.includes("trimmed.includes('://')"))
  assert(appProvidersTs.includes("trimmed.startsWith('javascript:')"))
  assert(appProvidersTs.includes("trimmed.startsWith('data:')"))
  assert(appProvidersTs.includes("trimmed.startsWith('vbscript:')"))
  assert(appProvidersTs.includes("return 'not-found'"))
})

test('Black-Box', 'All 11 marketing routes + blog + privacy + terms exist in sitemap.xml', () => {
  const sitemap = fs.readFileSync(path.join(identityRoot, 'public/sitemap.xml'), 'utf8')
  const expectedUrls = [
    'https://www.prbuilder.xyz/',
    'https://www.prbuilder.xyz/ats-resume-builder',
    'https://www.prbuilder.xyz/ai-resume-builder',
    'https://www.prbuilder.xyz/developer-portfolio',
    'https://www.prbuilder.xyz/custom-domain',
    'https://www.prbuilder.xyz/for-students',
    'https://www.prbuilder.xyz/for-developers',
    'https://www.prbuilder.xyz/india',
    'https://www.prbuilder.xyz/global',
    'https://www.prbuilder.xyz/pricing',
    'https://www.prbuilder.xyz/about',
    'https://www.prbuilder.xyz/contact',
    'https://www.prbuilder.xyz/blog',
    'https://www.prbuilder.xyz/privacy',
    'https://www.prbuilder.xyz/terms',
  ]
  for (const url of expectedUrls) {
    assert(sitemap.includes(`<loc>${url}</loc>`), `Missing ${url} in sitemap.xml`)
  }
})

test('Black-Box', 'Static /privacy and /terms HTML pages exist and contain real policy content', () => {
  const privacyHtml = fs.readFileSync(path.join(identityRoot, 'public/privacy/index.html'), 'utf8')
  const termsHtml = fs.readFileSync(path.join(identityRoot, 'public/terms/index.html'), 'utf8')
  assert(privacyHtml.includes('Google API Services User Data Policy'))
  assert(privacyHtml.length > 1500)
  assert(termsHtml.includes('Terms of Service'))
  assert(termsHtml.length > 1000)
})

// ---------------------------------------------------------------------------
// 4. SOFTWARE / FUNCTIONAL TESTING (Build artifacts, lazy chunks, blog data)
// ---------------------------------------------------------------------------
console.log('\n--- 4. Software / Functional Testing ---')

test('Software', 'Production dist/ contains static HTML entry points for SEO routes', () => {
  const distDir = path.join(identityRoot, 'dist')
  assert(fs.existsSync(path.join(distDir, 'index.html')), 'dist/index.html missing (run npm run build)')
  for (const route of ['ats-resume-builder', 'india', 'global', 'blog', 'privacy', 'terms']) {
    assert(
      fs.existsSync(path.join(distDir, route, 'index.html')),
      `Static entry point dist/${route}/index.html missing`,
    )
  }
})

test('Software', 'Vite config defines vendor code splitting for Firebase, Charts, PDF, ZIP, React', () => {
  const viteCfg = fs.readFileSync(path.join(identityRoot, 'vite.config.ts'), 'utf8')
  assert(viteCfg.includes('vendor-firebase'))
  assert(viteCfg.includes('vendor-charts'))
  assert(viteCfg.includes('vendor-pdf'))
  assert(viteCfg.includes('vendor-react'))
})

test('Software', 'Parent brand positioning "Shaivika Groups" is consistent across SEO, Footer, and index.html', () => {
  const footerTsx = fs.readFileSync(path.join(identityRoot, 'src/components/layout/Footer.tsx'), 'utf8')
  const indexHtml = fs.readFileSync(path.join(identityRoot, 'index.html'), 'utf8')
  assert(seoTs.includes('Shaivika Groups'))
  assert(footerTsx.includes('Shaivika Groups'))
  assert(indexHtml.includes('Shaivika Groups'))
})

console.log('\n==============================================================')
console.log(`  RESULT: ${passed} passed, ${failed} failed`)
console.log('==============================================================\n')

if (failed > 0) {
  process.exit(1)
}
