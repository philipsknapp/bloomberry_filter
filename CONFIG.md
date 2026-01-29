# Filter config schema

Config is a JSON file (e.g. `config.json`) with these optional keys. If a key is omitted, that filter is not applied.

## `location`

- **`countries`** (array of strings): Whitelist of country names. A job is kept only if its location resolves to one of these countries—**or** if its location doesn’t match any country in the mapping file (permissive: unknown locations count as a match).
- Location resolution uses **`country-mapping.json`** (see below): expressions in the job’s location text (e.g. `"USA - Remote"`, `"IN / Remote (IN)"`) are matched against the mapping file to get a country (e.g. `"USA"`, `"India"`). If we get a country, it must be in your `countries` list. If we get no country (no expression matches), the job is kept.
- Omit `location` or leave `countries` empty to skip the location filter (keep all jobs for that filter).

### `country-mapping.json`

Separate file that maps **location expressions** (as seen in job listings) to a **canonical country name**. The app matches the job’s raw location string against these expressions (substring, case-insensitive) and assigns the corresponding country. The country names used as keys in this file are the same values you put in `config.location.countries`.

- **Keys**: Canonical country names (e.g. `"USA"`, `"India"`, `"Canada"`).
- **Values**: Arrays of strings that may appear in a job’s location text. The first expression that matches (substring in the job location) wins; list more specific expressions first if needed.
- **No match**: If the job’s location string doesn’t match any expression in this file, the job is treated as passing the location filter (permissive—unknown locations count as a match).

You can edit this file to add countries or new expressions (e.g. new phrasing from newsletters). Do not change your config when the newsletter’s wording changes—only update the mapping file.

## `years_of_experience`

- **`min`** (number): Minimum years of experience required by the job. Jobs that state a requirement below this are filtered out. Omit for no minimum.
- **`max`** (number): Maximum years of experience required. Jobs that state a requirement above this are filtered out. Omit for no maximum.
- Jobs that don’t state years of experience can be treated as “no filter” (kept) or filtered out; behavior is up to the app.

## `salary_k`

Salary in **thousands** of dollars. E.g. $200k → use `200`.

- **`min`** (number): Minimum salary (in thousands). Jobs whose maximum salary is below this are filtered out. Omit for no minimum.
- **`max`** (number): Maximum salary (in thousands). Jobs whose minimum salary is above this are filtered out. Omit for no maximum.
- If the listing gives a range (e.g. $130k–$170k), the app can keep the job when that range overlaps your `min`–`max`. Omit either `min` or `max` to only filter on one side.

## Example

See `config.example.json` for a full example. Copy to `config.json` and edit. Ensure country names in `location.countries` match keys in `country-mapping.json`.
