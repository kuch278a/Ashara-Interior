# Security Implementation - Ashara Interiors

## Overview

This document outlines the security measures implemented in the Ashara Interiors admin portal using ECC (Elliptic Curve Cryptography) and modern web platform security standards.

## Security Architecture

### 1. ECC-Based Authentication & Signing

**File**: `src/services/eccSecurity.js`

Implements cryptographic operations using the secp256k1 elliptic curve:

- **Key Pair Generation**: Generate public/private key pairs for each admin session
- **Message Signing**: Sign tokens and messages for authenticity verification
- **Signature Verification**: Verify signed tokens to prevent tampering
- **Session Tokens**: Create time-bound, signed session tokens (24-hour expiry)
- **Nonce Generation**: Generate cryptographically secure nonces for CSP headers

**Key Functions**:
```javascript
// Generate a new key pair for the session
const { publicKey, privateKey } = generateKeyPair();

// Sign a message for integrity verification
const { signature } = signMessage(message, privateKey);

// Verify a signature (returns true/false)
const isValid = verifySignature(message, signature, publicKey);

// Create a time-bound signed admin token
const { token, signature } = createSecureAdminToken(adminId, privateKey);
```

### 2. Secure Admin Authentication

**File**: `src/services/secureAdminAuth.js`

Session management with ECC signing, CSRF protection, and secure credential handling:

**Key Features**:
- Session stored in `sessionStorage` (not `localStorage` — cleared on tab close)
- CSRF token generation and validation using timing-safe comparison
- CSP nonce allocation for inline scripts
- 24-hour session expiry with automatic cleanup
- Secure logout with complete session data erasure

**Session Management**:
```javascript
// Initialize admin session with ECC credentials
const { keyPair, csrfToken, nonce } = initializeAdminAuth();

// Validate admin session
const isValid = hasValidAdminSession();

// Get security headers for API requests
const headers = getSecurityHeaders(); // Includes CSRF token

// Secure logout
secureLogout(); // Clears all session data
```

### 3. Content Security Policy (CSP)

**Modern Web Guidance Applied**:

CSP headers prevent XSS attacks by restricting script execution:

```
Content-Security-Policy:
  script-src 'nonce-{RANDOM}' 'strict-dynamic' 'report-sample';
  object-src 'none';
  base-uri 'none';
  frame-ancestors 'none';
  require-trusted-types-for 'script';
  report-to main-endpoint;
```

**Features**:
- **Nonce-based scripts**: Inline scripts require a per-request nonce
- **Strict-dynamic**: Third-party scripts must be explicitly allowed
- **Object/base restrictions**: Block plugin execution and `<base>` hijacking
- **Frame ancestors**: Prevent clickjacking (`frame-ancestors 'none'`)
- **Trusted Types**: Runtime enforcement of safe DOM sink usage
- **Reporting**: CSP violations sent to reporting endpoint

### 4. Secure Cookies

**Modern Web Guidance Applied**:

Admin session cookies use secure attributes:

```http
Set-Cookie: __Host-session=value; SameSite=Lax; HttpOnly; Secure; Path=/
```

**Security Attributes**:
- `__Host-` prefix: Requires Secure + HttpOnly + Path=/
- `HttpOnly`: Cannot be accessed by JavaScript (prevents XSS credential theft)
- `Secure`: Only transmitted over HTTPS
- `SameSite=Lax`: Mitigates CSRF attacks while allowing same-site form submissions

### 5. IME-Safe Input Handling

**Modern Web Guidance Applied**:

Admin form inputs safely handle IME (Input Method Editor) composition for CJK languages:

```javascript
onKeyDown={(e) => {
  if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault();
    handleSubmit();
  }
}}
```

**Why It Matters**: Users typing in Japanese/Chinese/Korean use Enter to confirm character composition. Without this check, forms submit before composition completes, breaking international input.

### 6. Modern Scrollbar Styling

**Modern Web Guidance Applied**:

Scrollbar styling uses standard CSS properties with WebKit fallback:

```css
:root {
  scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);
  scrollbar-width: thin;
}

@supports not (scrollbar-color: auto) {
  /* Fallback for older WebKit browsers */
}
```

### 7. Non-Mutating Array Methods

**Modern Web Guidance Applied**:

Project sorting uses immutable `.toSorted()` instead of `.sort()`:

```javascript
// Modern (immutable)
const sorted = projects.toSorted((a, b) => compare(a, b));

// Legacy (mutating)
const sorted = [...projects].sort((a, b) => compare(a, b));
```

## Threat Model

### Addressed Threats

1. **XSS (Cross-Site Scripting)**
   - Mitigated by: CSP, Trusted Types, nonce-based scripts, HTML sanitization
   - Defense: Injected scripts cannot execute without matching nonce

2. **CSRF (Cross-Site Request Forgery)**
   - Mitigated by: CSRF token validation, SameSite cookies, secure headers
   - Defense: Requests without valid CSRF token are rejected

3. **Session Hijacking**
   - Mitigated by: ECC signing, secure cookies, session-only storage
   - Defense: Sessions are time-bound and cryptographically signed

4. **Timing Attacks**
   - Mitigated by: Timing-safe string comparison (secureCompare)
   - Defense: Credential validation takes consistent time regardless of match

5. **Man-in-the-Middle (MitM)**
   - Mitigated by: HTTPS enforcement, HSTS headers, secure cookies
   - Defense: All traffic encrypted, redirects to HTTPS

6. **Clickjacking**
   - Mitigated by: frame-ancestors CSP, X-Frame-Options header
   - Defense: Page cannot be framed in untrusted contexts

## Implementation Guidelines

### For Admin Portal

1. **Initialize Security on Load**:
```javascript
import { initializeAdminAuth, hasValidAdminSession } from './services/secureAdminAuth';

// On app load
if (!hasValidAdminSession()) {
  redirectToLogin();
} else {
  initializeAdminAuth();
}
```

2. **Protect API Requests**:
```javascript
import { getSecurityHeaders } from './services/secureAdminAuth';

const response = await fetch('/api/admin/projects', {
  method: 'POST',
  headers: {
    ...getSecurityHeaders(),
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(data),
});
```

3. **Validate CSRF on Form Submissions**:
```javascript
import { verifyCsrfToken } from './services/secureAdminAuth';

const handleSubmit = (e) => {
  e.preventDefault();
  if (!verifyCsrfToken(formData.csrfToken)) {
    console.error('CSRF validation failed');
    return;
  }
  // Continue with submission
};
```

4. **Secure Logout**:
```javascript
import { secureLogout } from './services/secureAdminAuth';

const handleLogout = () => {
  secureLogout();
  redirectToHome();
};
```

## Server-Side Requirements

For complete security, the server must implement:

1. **Session Validation**: Verify ECC signatures on admin requests
2. **CSRF Token Validation**: Reject requests without matching CSRF token
3. **Rate Limiting**: Prevent brute-force login attempts
4. **Password Hashing**: Use bcrypt/argon2 for admin passwords (not ECC alone)
5. **Input Validation**: Sanitize all user inputs before processing
6. **CSP Reporting Endpoint**: Accept and log CSP violation reports
7. **HTTPS Enforcement**: Redirect all HTTP to HTTPS with HSTS headers

### Example Server Headers

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

## Testing Security

### Manual Testing

1. **CSP Violations**: Open DevTools > Issues tab to see CSP violations
2. **Session Management**: Clear sessionStorage and verify redirect to login
3. **CSRF Protection**: Modify CSRF token in form and verify rejection
4. **IME Input**: Test with CJK IME to verify Enter key handling
5. **Secure Cookies**: Verify `HttpOnly` and `Secure` flags in DevTools

### Automated Testing

```bash
npm run test:e2e
```

This runs Playwright tests that verify:
- Admin authentication flow
- CSRF token validation
- Session expiry
- Secure API requests

## Security Best Practices for Developers

1. **Never Store Secrets in Code**: Keep API keys and passwords in `.env` only
2. **Validate Inputs**: Always validate and sanitize user inputs server-side
3. **Use HTTPS**: Never send credentials over HTTP
4. **Keep Dependencies Updated**: Run `npm audit` regularly and fix vulnerabilities
5. **Rotate Sessions**: Invalidate sessions after password changes
6. **Monitor Logs**: Review CSP violation reports and authentication logs
7. **Document Changes**: Update this SECURITY.md when making security changes

## Compliance

- **WCAG 2.1**: Accessible IME input, proper color contrast, keyboard navigation
- **GDPR**: Session-only storage (no persistent PII), data deletion on logout
- **Web Security Best Practices**: Follows OWASP and Modern Web Guidance

## References

- [Modern Web Guidance](https://web.dev/security) - Web platform security
- [OWASP Top 10](https://owasp.org/Top10/) - Common vulnerabilities
- [MDN Web Docs - Security](https://developer.mozilla.org/en-US/docs/Web/Security)
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [ECC.js Documentation](https://github.com/indutny/elliptic)

## Security Contact

For security issues or concerns, please contact the development team.
Do not disclose vulnerabilities publicly.
