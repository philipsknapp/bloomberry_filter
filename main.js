#!/usr/bin/env node

const path = require('path');
const fs = require('fs').promises;
const { program } = require('commander');
const { parseEml } = require('./parseEml');
const { extractJobs } = require('./extractJobs');
const { filterJobs, loadFilterConfig } = require('./filterJobs');
const { renderToHtml } = require('./renderHtml');

program
  .name('bloomberry-filter')
  .description('Filter Bloomberry job email (.eml) to HTML with only matching jobs')
  .argument('<eml>', 'path to .eml file')
  .action(async (emlPath) => {
    const configPath = path.join(__dirname, 'config.json');
    const dir = path.dirname(emlPath);
    const base = path.basename(emlPath, '.eml');
    const outputPath = path.join(dir, `FILTERED ${base}.html`);

    const { html } = await parseEml(emlPath);
    const jobs = extractJobs(html);
    const { config, countryMapping } = await loadFilterConfig(configPath);
    const filtered = filterJobs(jobs, config, countryMapping);
    const outHtml = renderToHtml(filtered);

    await fs.writeFile(outputPath, outHtml, 'utf8');
    console.log(`Wrote ${filtered.length} jobs to ${outputPath}`);
  });

program.parse();
