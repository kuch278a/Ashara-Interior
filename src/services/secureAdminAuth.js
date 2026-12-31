/**
 * Secure Admin Authentication using ECC.
 * Implements CSRF protection, session management, and secure credential storage.
 */

import {
  generateKeyPair,
  createSecureAdminToken,
  verifyAdminToken,
  generateNonce,
  secureCompare,
} from './eccSecurity.js';

const ADMIN_SESSION_KEY = '__Host-admin_session';
const CSRF_TOKEN_KEY = 'ashara_csrf_token';
const NONCE_KEY = 'ashara_csp_nonce';

/**
 * Initialize admin authentication system.
 * Stores keys in sessionStorage (not localStorage, as it's cleared on session end).
 * @returns {{ keyPair: object, csrfToken: string, nonce: string }}
 */
export function initializeAdminAuth() {
  try {
    // Check for existing session
    const existingSession = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (existingSession) {
      return JSON.parse(existingSession);
    }
    
    // Generate new credentials
    const keyPair = generateKeyPair();
    const csrfToken = generateNonce();
    const nonce = generateNonce();
    
    const authData = {
      keyPair,
      csrfToken,
      nonce,
      createdAt: Date.now(),
    };
    
    // Store in sessionStorage (secure: session-only, not persistent)
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(authData));
    
    // Store nonce for CSP header
    sessionStorage.setItem(NONCE_KEY, nonce);
    
    return authData;
  } catch (error) {
    console.error('Failed to initialize admin auth:', error);
    throw error;
  }
}

/**
 * Create a signed admin login request.
 * @param {string} adminId - Admin identifier
 * @param {string} password - Admin password (should be validated server-side)
 * @returns {{ token: string, signature: string, csrfToken: string, timestamp: number }}
 */
export function createLoginRequest(adminId, password) {
  try {
    const authData = initializeAdminAuth();
    
    // Note: Actual password validation should happen server-side with bcrypt/argon2
    // This demonstrates the ECC signing flow for secure authentication
    void password; // Password will be validated server-side
    
    // Create a signed token
    const { token, signature } = createSecureAdminToken(adminId, authData.keyPair.privateKey);
    
    return {
      token,
      signature,
      publicKey: authData.keyPair.publicKey,
      csrfToken: authData.csrfToken,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('Failed to create login request:', error);
    throw error;
  }
}

/**
 * Validate an admin session token.
 * @param {string} token - Session token
 * @param {string} signature - Token signature
 * @returns {boolean | object}
 */
export function validateAdminSession(token, signature) {
  try {
    const authData = JSON.parse(sessionStorage.getItem(ADMIN_SESSION_KEY));
    if (!authData) {
      console.warn('No active admin session');
      return false;
    }
    
    // Verify the token signature using stored public key
    const decoded = verifyAdminToken(token, signature, authData.keyPair.publicKey);
    
    if (!decoded) {
      console.warn('Invalid or expired admin token');
      return false;
    }
    
    return decoded;
  } catch (error) {
    console.error('Failed to validate admin session:', error);
    return false;
  }
}

/**
 * Verify CSRF token for form submissions.
 * @param {string} submittedToken - CSRF token from form
 * @returns {boolean}
 */
export function verifyCsrfToken(submittedToken) {
  try {
    const authData = JSON.parse(sessionStorage.getItem(ADMIN_SESSION_KEY));
    if (!authData) {
      console.warn('No active session for CSRF verification');
      return false;
    }
    
    // Use timing-safe comparison
    return secureCompare(submittedToken, authData.csrfToken);
  } catch (error) {
    console.error('CSRF token verification failed:', error);
    return false;
  }
}

/**
 * Get CSP nonce for inline scripts.
 * @returns {string}
 */
export function getCspNonce() {
  return sessionStorage.getItem(NONCE_KEY) || '';
}

/**
 * Secure admin logout with session cleanup.
 */
export function secureLogout() {
  try {
    // Clear all admin session data
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    sessionStorage.removeItem(CSRF_TOKEN_KEY);
    sessionStorage.removeItem(NONCE_KEY);
    
    // Clear any sensitive cookies (if using cookies)
    // document.cookie = '__Host-admin_session=; Max-Age=0; Secure; HttpOnly; Path=/; SameSite=Lax';
    
    console.info('Admin session cleared securely');
    return true;
  } catch (error) {
    console.error('Logout cleanup failed:', error);
    return false;
  }
}

/**
 * Check if an active admin session exists and is valid.
 * @returns {boolean}
 */
export function hasValidAdminSession() {
  try {
    const session = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!session) return false;
    
    const authData = JSON.parse(session);
    const sessionAge = Date.now() - authData.createdAt;
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    if (sessionAge > maxAge) {
      secureLogout();
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Session validation failed:', error);
    return false;
  }
}

/**
 * Get security headers for fetch requests (CSRF token, etc).
 * @returns {{ 'X-CSRF-Token': string, 'X-Requested-With': string }}
 */
export function getSecurityHeaders() {
  try {
    const authData = JSON.parse(sessionStorage.getItem(ADMIN_SESSION_KEY));
    if (!authData) {
      return {};
    }
    
    return {
      'X-CSRF-Token': authData.csrfToken,
      'X-Requested-With': 'XMLHttpRequest',
      'Content-Type': 'application/json',
    };
  } catch (error) {
    console.error('Failed to get security headers:', error);
    return {};
  }
}

export default {
  initializeAdminAuth,
  createLoginRequest,
  validateAdminSession,
  verifyCsrfToken,
  getCspNonce,
  secureLogout,
  hasValidAdminSession,
  getSecurityHeaders,
};
