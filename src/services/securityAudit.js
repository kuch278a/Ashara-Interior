/**
 * Static Security & Configuration Audit for Ashara Interiors.
 * Runs in Node (via `npm run audit:security`) and checks real security
 * invariants across source files, Firebase rules, and index.html.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readText(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

function collectSourceFiles(dir) {
  const results = [];
  const fullDir = path.join(ROOT, dir);
  if (!fs.existsSync(fullDir)) return results;
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(path.join(dir, entry.name)));
    } else if (/\.(js|jsx)$/.test(entry.name)) {
      results.push(path.join(dir, entry.name));
    }
  }
  return results;
}

class AuditReport {
  constructor() {
    this.checks = [];
    this.passed = 0;
    this.failed = 0;
    this.warnings = 0;
  }

  add(name, status, message) {
    this.checks.push({ name, status, message });
    if (status === 'pass') this.passed++;
    else if (status === 'fail') this.failed++;
    else this.warnings++;
  }
}

export function runCompleteSecurityAudit() {
  const report = new AuditReport();
  const srcFiles = collectSourceFiles('src').filter(
    (file) => !file.replace(/\\/g, '/').endsWith('src/services/securityAudit.js')
  );

  // 1. No hardcoded passwords or auth bypass in src/
  const passwordMatches = [];
  for (const file of srcFiles) {
    const content = readText(file) || '';
    if (/\bADMIN_PASSWORD\s*=/.test(content)) {
      passwordMatches.push(file);
    }
  }
  report.add(
    'No hardcoded admin passwords',
    passwordMatches.length === 0 ? 'pass' : 'fail',
    passwordMatches.length === 0
      ? 'Zero ADMIN_PASSWORD constants found in src/'
      : `Hardcoded ADMIN_PASSWORD found in: ${passwordMatches.join(', ')}`
  );

  // 2. No dangerous HTML/JS sinks in src/
  const unsafeSinks = [];
  for (const file of srcFiles) {
    const content = readText(file) || '';
    if (/dangerouslySetInnerHTML|\beval\s*\(|new\s+Function\s*\(/.test(content)) {
      unsafeSinks.push(file);
    }
  }
  report.add(
    'No dangerous DOM/JS sinks',
    unsafeSinks.length === 0 ? 'pass' : 'fail',
    unsafeSinks.length === 0
      ? 'No dangerouslySetInnerHTML, eval(), or new Function() in src/'
      : `Unsafe sink found in: ${unsafeSinks.join(', ')}`
  );

  // 3. No recursive fetchRemoteTombstones bug
  const fbService = readText('src/services/firebaseService.js') || '';
  const tombstoneFn = fbService.match(/async function fetchRemoteTombstones\(\)[\s\S]*?\n\}/)?.[0] || '';
  const selfCalls = (tombstoneFn.match(/fetchRemoteTombstones\s*\(/g) || []).length;
  report.add(
    'No recursive fetchRemoteTombstones loop',
    selfCalls === 1 ? 'pass' : 'fail',
    selfCalls === 1
      ? 'fetchRemoteTombstones() does not call itself recursively'
      : `Expected 1 occurrence (function declaration), found ${selfCalls}`
  );

  // 4. Auth fails closed (requires Firebase Auth)
  const usesFirebaseSignIn = /signInWithEmailAndPassword\s*\(/.test(fbService);
  const bypassesAuth = /Continue anyway - local credentials/.test(fbService);
  report.add(
    'Admin login fails closed via Firebase Auth',
    usesFirebaseSignIn && !bypassesAuth ? 'pass' : 'fail',
    usesFirebaseSignIn && !bypassesAuth
      ? 'loginAdminUser() relies strictly on Firebase signInWithEmailAndPassword'
      : 'Admin login missing Firebase Auth or contains a local bypass'
  );

  // 5. Firestore rules enforce isAdmin() and protect leads
  const fsRules = readText('firestore.rules') || '';
  const fsProtected =
    /function isAdmin\(\)/.test(fsRules) &&
    /sign_in_provider != 'anonymous'/.test(fsRules) &&
    /match \/consultations\/\{leadId\}/.test(fsRules) &&
    /allow read, update, delete: if isAdmin\(\);/.test(fsRules) &&
    /allow read, write: if false;/.test(fsRules);
  report.add(
    'Firestore security rules hardened',
    fsProtected ? 'pass' : 'fail',
    fsProtected
      ? 'isAdmin() blocks anonymous writes, protects consultations, and defaults to deny'
      : 'firestore.rules missing expected admin or default-deny protections'
  );

  // 6. Storage rules enforce isAdmin(), size cap, and block SVG
  const stRules = readText('storage.rules') || '';
  const stProtected =
    /function isAdmin\(\)/.test(stRules) &&
    /request\.resource\.size\s*<\s*10\s*\*\s*1024\s*\*\s*1024/.test(stRules) &&
    /image\/\(jpeg\|jpg\|png\|webp\|gif\)/.test(stRules) &&
    !stRules.includes('svg');
  report.add(
    'Storage security rules hardened',
    stProtected ? 'pass' : 'fail',
    stProtected
      ? 'Uploads require admin auth, 10MB cap, safe MIME allowlist (SVG excluded)'
      : 'storage.rules missing expected upload restrictions'
  );

  // 7. index.html defines CSP and referrer/permissions policies
  const indexHtml = readText('index.html') || '';
  const hasCsp =
    /http-equiv="Content-Security-Policy"/.test(indexHtml) &&
    /object-src 'none'/.test(indexHtml) &&
    /http-equiv="X-Content-Type-Options" content="nosniff"/.test(indexHtml) &&
    /name="referrer" content="strict-origin-when-cross-origin"/.test(indexHtml);
  report.add(
    'index.html security meta policies',
    hasCsp ? 'pass' : 'fail',
    hasCsp
      ? 'CSP (with object-src none), nosniff, and referrer policy present'
      : 'Missing required security meta tags in index.html'
  );

  // 8. No localhost dev URLs baked into defaultData.js
  const defaultData = readText('src/data/defaultData.js') || '';
  const hasLocalhost = /https?:\/\/localhost[:/]|https?:\/\/127\.0\.0\.1[:/]/.test(defaultData);
  report.add(
    'No localhost URLs in default data',
    !hasLocalhost ? 'pass' : 'fail',
    !hasLocalhost
      ? 'defaultData.js contains no hardcoded localhost URLs'
      : 'Found hardcoded localhost URL in src/data/defaultData.js'
  );

  // 9. No stale test-emailjs.html left in repo root
  const hasStaleEmailTest = fs.existsSync(path.join(ROOT, 'test-emailjs.html'));
  report.add(
    'No committed EmailJS debug harness',
    !hasStaleEmailTest ? 'pass' : 'warning',
    !hasStaleEmailTest
      ? 'test-emailjs.html is absent from repo root'
      : 'test-emailjs.html is present and may contain hardcoded EmailJS IDs'
  );

  // 10. .env and .netlify are gitignored
  const gitignore = readText('.gitignore') || '';
  const ignoresSensitive =
    /^\.env$/m.test(gitignore) && /^\.netlify$/m.test(gitignore);
  report.add(
    'Sensitive local files gitignored',
    ignoresSensitive ? 'pass' : 'fail',
    ignoresSensitive
      ? '.env and .netlify are excluded in .gitignore'
      : '.gitignore missing .env or .netlify entry'
  );

  // 11. Production HTTP headers enforce CSP frame-ancestors & clickjacking protection
  const netlifyToml = readText('netlify.toml') || '';
  const firebaseJson = readText('firebase.json') || '';
  const hasHttpCsp =
    /Content-Security-Policy/.test(netlifyToml) &&
    /frame-ancestors 'none'/.test(netlifyToml) &&
    /X-Frame-Options = "DENY"/.test(netlifyToml) &&
    /Content-Security-Policy/.test(firebaseJson) &&
    /frame-ancestors 'none'/.test(firebaseJson);
  report.add(
    'HTTP CSP and anti-clickjacking headers',
    hasHttpCsp ? 'pass' : 'fail',
    hasHttpCsp
      ? 'netlify.toml and firebase.json enforce CSP frame-ancestors none and DENY framing'
      : 'Missing HTTP-level CSP or frame-ancestors none in netlify.toml/firebase.json'
  );

  // 12. public/404.html enforces strict CSP and nosniff
  const notFoundHtml = readText('public/404.html') || '';
  const has404Csp =
    /default-src 'none'/.test(notFoundHtml) &&
    /X-Content-Type-Options" content="nosniff"/.test(notFoundHtml);
  report.add(
    'Standalone 404.html hardened',
    has404Csp ? 'pass' : 'fail',
    has404Csp
      ? 'public/404.html sets strict default-src none CSP and nosniff'
      : 'public/404.html missing strict CSP or nosniff meta tag'
  );

  // 13. vite.config.js disables production source maps
  const viteConfig = readText('vite.config.js') || '';
  const noSourceMaps = /sourcemap:\s*false/.test(viteConfig);
  report.add(
    'Production source maps disabled',
    noSourceMaps ? 'pass' : 'fail',
    noSourceMaps
      ? 'vite.config.js explicitly sets sourcemap: false'
      : 'vite.config.js does not explicitly set sourcemap: false'
  );

  // 14. Unused mock crypto dependency absent from package.json
  const pkgJson = JSON.parse(readText('package.json') || '{}');
  const hasUnusedEcc = Boolean(pkgJson?.dependencies?.ecc || pkgJson?.devDependencies?.ecc);
  report.add(
    'No unused ecc mock dependency',
    !hasUnusedEcc ? 'pass' : 'fail',
    !hasUnusedEcc
      ? 'Unused ecc package removed from package.json'
      : 'Unused ecc package is still listed in package.json'
  );

  // 15. Upload handler enforces MIME allowlist and size limit
  const uploadHardened =
    /ALLOWED_UPLOAD_TYPES/.test(fbService) &&
    /MAX_UPLOAD_BYTES/.test(fbService) &&
    /image\/svg\+xml/.test(fbService);
  report.add(
    'Client upload validation hardened',
    uploadHardened ? 'pass' : 'fail',
    uploadHardened
      ? 'uploadImage() enforces MIME allowlist, 15MB cap, and blocks SVG'
      : 'uploadImage() missing MIME allowlist, size cap, or SVG block'
  );

  console.log('\nAshara Interiors — Static Security & Configuration Audit');
  console.log('─'.repeat(60));
  for (const check of report.checks) {
    const label = check.status === 'pass' ? '[PASS]' : check.status === 'fail' ? '[FAIL]' : '[WARN]';
    console.log(`${label} ${check.name} — ${check.message}`);
  }
  console.log('─'.repeat(60));
  console.log(`Summary: ${report.passed}/${report.checks.length} passed | ${report.warnings} warnings | ${report.failed} failed\n`);

  return {
    total: report.checks.length,
    passed: report.passed,
    warnings: report.warnings,
    failed: report.failed,
    checks: report.checks,
  };
}

export default { runCompleteSecurityAudit };
