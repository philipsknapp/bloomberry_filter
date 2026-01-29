const fs = require('fs').promises;
const path = require('path');

/**
 * Resolve raw location string to a country name using the mapping.
 * Returns the first country whose expressions (substring, case-insensitive) match the location.
 * Returns null if no country matches (permissive: unknown = pass).
 * @param {string} locationText - Raw location from the job (e.g. "USA - Remote")
 * @param {Object.<string, string[]>} countryMapping - Map of country name → array of expressions
 * @returns {string|null} Country name or null
 */
function resolveCountry(locationText, countryMapping) {
  const lower = locationText.toLowerCase();
  for (const country of Object.keys(countryMapping)) {
    const expressions = countryMapping[country];
    for (const expr of expressions) {
      if (expr && lower.includes(expr.toLowerCase())) {
        return country;
      }
    }
  }
  return null;
}

/**
 * Apply location filter: job passes if location resolves to a whitelisted country, or if it doesn't resolve (permissive).
 * If config has no location filter, all jobs pass.
 */
function passesLocation(job, config, countryMapping) {
  const loc = config.location;
  if (!loc || !loc.countries || loc.countries.length === 0) return true;

  const country = resolveCountry(job.location, countryMapping);
  if (country === null) return true; // unknown location = pass
  return loc.countries.includes(country);
}

/**
 * Helper: job passes if its range [job[minKey], job[maxKey]] overlaps config range [configSection.min, configSection.max].
 * If config has no min/max, pass. If job has no min/max, pass (permissive).
 * @param {{ min?: number|null, max?: number|null }} configSection - e.g. config.years_of_experience or config.salary_k
 * @param {Object} job - Job object with min/max properties
 * @param {string} minKey - Property name for job's minimum (e.g. 'yearsMin', 'salaryMinK')
 * @param {string} maxKey - Property name for job's maximum (e.g. 'yearsMax', 'salaryMaxK')
 * @returns {boolean}
 */
function passesRangeFilter(configSection, job, minKey, maxKey) {
  if (!configSection) return true;
  const configMin = configSection.min;
  const configMax = configSection.max;
  if ((configMin === null || configMin === undefined) && (configMax === null || configMax === undefined)) return true;

  const jobMin = job[minKey] ?? job[maxKey];
  const jobMax = job[maxKey] ?? job[minKey];
  if (jobMin === null && jobMax === null) return true; // job doesn't state value

  if (configMin !== null && configMin !== undefined && (jobMax ?? jobMin) <= configMin) return false; // job max below our min
  if (configMax !== null && configMax !== undefined && (jobMin ?? jobMax) >= configMax) return false; // job min above our max
  return true;
}

/**
 * Apply years-of-experience filter: job passes if its stated range overlaps [config.min, config.max].
 * If job has no years stated, pass (permissive). If config has no years filter, pass.
 */
function passesYears(job, config) {
  return passesRangeFilter(config.years_of_experience, job, 'yearsMin', 'yearsMax');
}

/**
 * Apply salary filter: job passes if its salary range overlaps [config.min, config.max].
 * If job has no salary stated, pass (permissive). If config has no salary filter, pass.
 */
function passesSalary(job, config) {
  return passesRangeFilter(config.salary_k, job, 'salaryMinK', 'salaryMaxK');
}

/**
 * Filter jobs by config (location, years_of_experience, salary_k).
 * Uses countryMapping to resolve job.location to a country for the location filter.
 * @param {Object[]} jobs - List of job objects from extractJobs
 * @param {Object} config - User config (location.countries, years_of_experience, salary_k)
 * @param {Object.<string, string[]>} countryMapping - Country name → expressions (from country-mapping.json)
 * @returns {Object[]} Filtered list of job objects (same shape)
 */
function filterJobs(jobs, config, countryMapping) {
  if (!config) return jobs;
  return jobs.filter(
    (job) =>
      passesLocation(job, config, countryMapping) &&
      passesYears(job, config) &&
      passesSalary(job, config)
  );
}

/**
 * Load config and country mapping from the project directory.
 * @param {string} [configPath] - Path to config JSON (default: config.json next to cwd)
 * @param {string} [mappingPath] - Path to country-mapping JSON (default: country-mapping.json next to config)
 */
async function loadFilterConfig(configPath, mappingPath) {
  const base = path.dirname(configPath || path.join(process.cwd(), 'config.json'));
  const configFile = configPath || path.join(base, 'config.json');
  const mappingFile = mappingPath || path.join(base, 'country-mapping.json');

  const [configRaw, mappingRaw] = await Promise.all([
    fs.readFile(configFile, 'utf8'),
    fs.readFile(mappingFile, 'utf8'),
  ]);

  const config = JSON.parse(configRaw);
  const countryMapping = JSON.parse(mappingRaw);
  return { config, countryMapping };
}

module.exports = {
  filterJobs,
  loadFilterConfig,
  resolveCountry,
  passesLocation,
  passesYears,
  passesSalary,
};
