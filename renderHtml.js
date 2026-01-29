/**
 * Render a list of job objects to a single HTML document by reusing each job's rawHtml.
 * @param {Object[]} jobs - Filtered list of job objects (each must have rawHtml)
 * @param {Object} [options] - Optional: { title?: string }
 * @returns {string} Full HTML document string
 */
function renderToHtml(jobs, options = {}) {
  const title = options.title !== undefined ? options.title : 'Filtered jobs';
  const parts = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `<title>${escapeHtml(title)}</title>`,
    '</head>',
    '<body>',
    ...jobs.flatMap((job, i) => (i > 0 ? ['<br><br>', job.rawHtml || ''] : [job.rawHtml || ''])),
    '</body>',
    '</html>',
  ];
  return parts.join('\n');
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return String(text).replace(/[&<>"']/g, (ch) => map[ch]);
}

module.exports = { renderToHtml };
