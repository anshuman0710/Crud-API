# The Polite Scraper

## Description

This scraper implements a polite, modular pipeline for Books to Scrape:

Fetch -> Extract -> Normalize -> Validate -> Store -> Report

It processes the first 3 catalogue pages, discovers 60 unique book URLs, extracts data from each detail page, validates records with Zod, and writes output files with run metadata.

## Target Classification

- Target: Books to Scrape
- URL: https://books.toscrape.com/
- Why it is appropriate: it is a public sandbox built for scraping practice
- Scope: only the first 3 catalogue pages
- Data collected: public book metadata
- Robots.txt result: https://books.toscrape.com/robots.txt returns 404 at the time of this assignment

"I will not reuse this code on another site without checking its rules and terms first."

Short ethics note:
- Prefer an official API when one exists.
- Never bypass logins, paywalls, or access controls.
- Respect site rules and terms.
- Collect only the data required.

## Tech Stack

- Node.js
- Built-in Fetch
- Cheerio
- Zod

## Installation

```bash
npm install
```

## Run

```bash
npm start
```

Optional failure-handling demo (adds one fake URL):

```bash
node src/index.js --include-fake-url
```

## Output Files

- output/books.json
- output/errors.json
- output/run-report.json

## Record Schema

Example normalized record:

```json
{
  "title": "A Light in the Attic",
  "product_url": "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html",
  "price_text": "£51.77",
  "price_gbp": 51.77,
  "availability_text": "In stock (22 available)",
  "rating_text": "Three",
  "description": null,
  "source_page": "https://books.toscrape.com/catalogue/page-1.html",
  "fetched_at": "2026-08-22T12:34:56.000Z"
}
```

## Politeness Rules

- Identifying User-Agent on real requests
- Request timeout (default 10 seconds)
- HTTP status check before parsing
- At least 500ms delay between real requests
- HTML caching to avoid unnecessary repeated requests
- Cached reads do not wait because no network request is made

## Failure Handling

- One bad URL does not stop the run
- Timeout and 5xx responses are retried once
- 404 and 403 are not retried
- Invalid pages are written to output/errors.json

## Limitation

The scraper relies on current page structure and selectors, so significant HTML layout changes may require selector updates.

## Why No Browser Was Needed

The required book data is already present in static HTML responses from the server, so a browser automation layer would add unnecessary complexity and runtime cost.

## Ethics

- Use an official API when available
- Never bypass logins or paywalls
- Never bypass access controls
- Collect only necessary data

## Example run-report.json

```json
{
  "started_at": "2026-08-22T06:39:36.895Z",
  "finished_at": "2026-08-22T06:39:38.673Z",
  "duration_ms": 1778,
  "catalogue_pages": 3,
  "detail_pages": 60,
  "pages_fetched": 0,
  "cache_hits": 63,
  "valid_records": 60,
  "invalid_records": 0,
  "failed_pages": 0
}
```
