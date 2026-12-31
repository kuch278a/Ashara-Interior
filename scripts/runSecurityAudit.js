#!/usr/bin/env node

/**
 * Security Audit Runner
 * Run comprehensive ECC-based security checks on the Ashara Interiors project
 */

import securityAudit from '../src/services/securityAudit.js';

// Run the complete audit
const auditResults = securityAudit.runCompleteSecurityAudit();

// Exit with appropriate code
process.exit(auditResults.failed > 0 ? 1 : 0);
