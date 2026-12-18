import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '../..')

const requiredFiles = [
  'firebase.json',
  'firestore.rules',
  'firestore.indexes.json',
  'api/_rateLimit.js',
  'api/cashfree-order.js',
  'api/cashfree-verify.js',
  'api/gemini.js',
  'kaizenq-identity/src/lib/firebase.ts',
]

let missing = 0
console.log('Verifying PR Builder Firebase + Vercel API backend...')

for (const relPath of requiredFiles) {
  const fullPath = path.join(rootDir, relPath)
  if (!fs.existsSync(fullPath)) {
    console.error(`  ✗ Missing: ${relPath}`)
    missing += 1
  } else {
    console.log(`  ✓ Verified: ${relPath}`)
  }
}

if (missing > 0) {
  console.error(`\nBackend verification failed: ${missing} required file(s) missing.`)
  process.exit(1)
}

console.log('\n✓ All Firebase & Vercel API backend files verified successfully.')
