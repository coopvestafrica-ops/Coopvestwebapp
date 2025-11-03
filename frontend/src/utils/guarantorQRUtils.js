/**
 * Utility functions for generating and managing loan guarantee QR codes
 */

/**
 * Generates a unique code for loan guarantees
 * @param {string} loanId The ID of the loan
 * @param {Object} options Additional options for code generation
 * @returns {string} The generated guarantee code
 */
function generateGuarantorCode(loanId, options = {}) {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substr(2, 5);
  return `GUAR-${loanId}-${timestamp}${randomPart}`.toUpperCase();
}

/**
 * Creates a shareable URL for the guarantor QR code
 * @param {string} code The guarantor code
 * @returns {string} The full URL for the guarantee
 */
function createGuarantorShareUrl(code) {
  // Use environment variable for base URL in production
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
  return `${baseUrl}/guarantor/loan?code=${encodeURIComponent(code)}`;
}

/**
 * Validates a guarantor code format
 * @param {string} code The code to validate 
 * @returns {boolean} Whether the code is valid
 */
function isValidGuarantorCode(code) {
  const pattern = /^GUAR-[A-Z0-9]+-[A-Z0-9]+$/;
  return pattern.test(code);
}

/**
 * Extracts loan ID from a guarantor code
 * @param {string} code The guarantor code
 * @returns {string|null} The loan ID or null if invalid
 */
function extractLoanIdFromCode(code) {
  if (!isValidGuarantorCode(code)) return null;
  const parts = code.split('-');
  return parts[1] || null;
}

export {
  generateGuarantorCode,
  createGuarantorShareUrl,
  isValidGuarantorCode,
  extractLoanIdFromCode
};