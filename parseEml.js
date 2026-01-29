const fs = require('fs').promises;
const { simpleParser } = require('mailparser');

/**
 * Parse an .eml file and return the email body.
 * Prefers HTML part; falls back to plain text if no HTML.
 * @param {string} filePath - Path to the .eml file
 * @returns {Promise<{ html?: string, text?: string }>} Body content (html and/or text)
 */
async function parseEml(filePath) {
  const raw = await fs.readFile(filePath);
  const parsed = await simpleParser(raw);

  if (parsed.html) {
    return { html: parsed.html };
  }
  if (parsed.text) {
    return { text: parsed.text };
  }
  throw new Error('No HTML or text body in email');
}

module.exports = { parseEml };
