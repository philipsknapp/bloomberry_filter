const path = require('path');
const { parseEml } = require('./parseEml');
const { extractJobs } = require('./extractJobs');
const { filterJobs, loadFilterConfig } = require('./filterJobs');

async function main() {
  const dir = __dirname;
  const emlPath = path.join(dir, '[Bloomberry] Remote Software Engineering jobs for Jan. 28.eml');
  const configPath = path.join(dir, 'config.json');

  // Parse EML → extract job objects
  const { html } = await parseEml(emlPath);
  const allJobs = extractJobs(html);
  console.log('Extracted', allJobs.length, 'jobs from email\n');

  // Load config and country mapping
  const { config, countryMapping } = await loadFilterConfig(configPath);
  console.log('Config:', JSON.stringify(config, null, 2).split('\n').slice(0, 12).join('\n') + ' ...\n');

  // Filter
  const filtered = filterJobs(allJobs, config, countryMapping);
  console.log('After filter:', filtered.length, 'jobs\n');

  // Show first 5 filtered jobs
  console.log('First 5 matching jobs:');
  filtered.slice(0, 5).forEach((job, i) => {
    const salary = job.salaryMinK != null || job.salaryMaxK != null
      ? `$${job.salaryMinK ?? '?'}k–$${job.salaryMaxK ?? '?'}k`
      : '—';
    const years = job.yearsMin != null || job.yearsMax != null
      ? `${job.yearsMin ?? '?'}–${job.yearsMax ?? '?'} yrs`
      : '—';
    console.log(`  ${i + 1}. ${job.title}`);
    console.log(`     ${job.company} | ${job.location} | ${salary} | ${years}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
