# Pipeline

1. **Parse EML** – Read the `.eml` file and get the email body (prefer HTML part; fallback to plain text).
2. **Extract to job objects** – Parse the body into a list of plain JS objects (one per job listing). Each object has the shape below.
3. **Filter** – Apply config (location, years of experience, salary) to the list. Result is a shorter list of the same shape.
4. **Render to HTML** – Convert the filtered list of job objects back into a single HTML document for output.

All steps work with the same **job object** shape; no HTML is passed to the filter step.

---

## Job object shape

Each item in the list is a plain object with at least:

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | Job title (e.g. "Software Engineer - Remote") |
| `url` | string | Apply link URL |
| `location` | string | Raw location text as it appears in the listing (e.g. "USA - Remote", "IN / Remote (IN)") |
| `company` | string | Company name |
| `salaryMinK` | number \| null | Minimum salary in thousands (e.g. 130 for $130k). `null` if not stated. |
| `salaryMaxK` | number \| null | Maximum salary in thousands. `null` if not stated. |
| `yearsMin` | number \| null | Minimum years of experience required. `null` if not stated. |
| `yearsMax` | number \| null | Maximum years of experience required. `null` if not stated. |
| `snippet` | string | Short description/snippet from the listing (optional; can be `""`) |
| `rawHtml` | string | Original HTML block for this job (so we can preserve formatting when rendering, or rebuild from fields) |

Extraction parses the email body once and fills these fields. Filtering uses `location`, `salaryMinK`/`salaryMaxK`, `yearsMin`/`yearsMax` (and config + country-mapping). Rendering takes the filtered objects and produces the output HTML (using `rawHtml` and/or the individual fields).
