# bloomberry_filter

Filters email files (.eml) from the Bloomberry Remote Jobs mailing list to an HTML file containing only jobs that match your criteria.

## Setup

```bash
npm install
```

## Config

- **config.json** — Filter rules: `location.countries` (whitelist), `years_of_experience.min` / `max`, `salary_k.min` / `max`. Copy `config.example.json` to `config.json` and edit. The app filters permissively - if you don't specify values for an attribute, it assumes any value for that attribute is acceptable. See CONFIG.md for the full schema.
- **country-mapping.json** — Maps location text from listings (e.g. "USA - Remote") to country names used in `config.location.countries`. You can edit this to add or change expressions, based on what you see on the mailing list. This is not standardized, and there are some idiosyncratic location descriptions, so the app filters this permissively as well - weird locations are auto-included for your perusal.

## Usage

From the project directory:

```bash
node main.js path/to/email.eml
```

Output is written to the same directory as the input file, with the same base name prefixed by `FILTERED` and extension `.html` (e.g. `FILTERED email.html`). The CLI reads `config.json` and `country-mapping.json` from the project folder.