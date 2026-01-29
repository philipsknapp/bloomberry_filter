const cheerio = require('cheerio');

/**
 * Extract job listings from email HTML into a list of job objects.
 * Expects Bloomberry-style HTML: "N) <b><a href="...">Title</a></b> (Location), Company - <i>...</i>"
 * @param {string} html - HTML body of the email
 * @returns {Array<{ title: string, url: string, location: string, company: string, salaryMinK: number|null, salaryMaxK: number|null, yearsMin: number|null, yearsMax: number|null, snippet: string, rawHtml: string }>}
 */
function extractJobs(html) {
  const jobs = [];

  // Match each job block: "N) <b><a href=..." until the next "M) <b><a href=" or end of string
  const blockRegex = /\d+\)\s*<b>\s*<a\s+href=[\s\S]*?(?=\d+\)\s*<b>\s*<a\s+href=|$)/gi;
  const matches = html.matchAll(blockRegex);

  for (const match of matches) {
    const block = match[0];

    const $ = cheerio.load(block, { decodeEntities: true });
    const firstLink = $('a[href]').first();
    const url = firstLink.attr('href') || '';
    const title = firstLink.text().trim() || '';

    if (!url || !title) continue;

    const rawText = $.text();
    const location = parseLocation(block);
    const company = parseCompany(block);
    const { min: salaryMinK, max: salaryMaxK } = parseSalary(rawText);
    const { min: yearsMin, max: yearsMax } = parseYears(rawText);
    const snippet = parseSnippet($, block);

    jobs.push({
      title,
      url,
      location,
      company,
      salaryMinK,
      salaryMaxK,
      yearsMin,
      yearsMax,
      snippet,
      rawHtml: block.trim(),
    });
  }

  return jobs;
}

function parseLocation(block) {
  // After </a></b> we have " (Location), Company - ". Match first parenthesized segment.
  const m = block.match(/<\/a><\/b>\s*\(([^)]*)\)\s*,/);
  return m ? m[1].trim() : '';
}

function parseCompany(block) {
  // "), Company - " or "), Company - <i>"
  const m = block.match(/\),\s*([^<-]+)\s*-\s*</);
  return m ? m[1].trim() : '';
}

function parseSalary(text) {
  // $130k to $170k or $200k
  const range = text.match(/\$(\d+)k\s+to\s+\$(\d+)k/i);
  if (range) {
    return { min: parseInt(range[1], 10), max: parseInt(range[2], 10) };
  }
  const single = text.match(/\$(\d+)k/);
  if (single) {
    const k = parseInt(single[1], 10);
    return { min: k, max: k };
  }
  return { min: null, max: null };
}

function parseYears(text) {
  // "5 years of experience" or "8-12 years" or "10+ years"
  const simple = text.match(/(\d+)\s*years?\s+of\s+experience/i);
  if (simple) {
    const n = parseInt(simple[1], 10);
    return { min: n, max: n };
  }
  const range = text.match(/(\d+)\s*-\s*(\d+)\s*years?/i);
  if (range) {
    return { min: parseInt(range[1], 10), max: parseInt(range[2], 10) };
  }
  const plus = text.match(/(\d+)\+\s*years?/i);
  if (plus) {
    return { min: parseInt(plus[1], 10), max: null };
  }
  return { min: null, max: null };
}

function parseSnippet($, block) {
  const $block = cheerio.load(block, { decodeEntities: true });
  const italics = $block('i').toArray();
  if (italics.length < 2) {
    const text = $block('i').first().text().trim();
    return text || '';
  }
  // First <i> is often salary; second is snippet. Skip first if it looks like salary.
  const first = $block(italics[0]).text().trim();
  if (/^\$?\d+k/.test(first)) {
    return $block(italics[1]).text().trim();
  }
  return first;
}

module.exports = { extractJobs };
