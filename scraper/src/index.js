const path = require("path");

const { discoverCatalogue } = require("./catalogue");
const { PoliteFetcher } = require("./fetcher");
const { normalizeRecord } = require("./normalize");
const { parseBookDetail } = require("./parser");
const { validateRecord } = require("./validator");
const {
    ensureDir,
    readJsonIfExists,
    safeFilenameFromUrl,
    writeJson
} = require("./utils");

const ROOT_DIR = path.resolve(__dirname, "..");
const CACHE_DIR = path.join(ROOT_DIR, "cache");
const OUTPUT_DIR = path.join(ROOT_DIR, "output");

const BOOKS_FILE = path.join(OUTPUT_DIR, "books.json");
const ERRORS_FILE = path.join(OUTPUT_DIR, "errors.json");
const REPORT_FILE = path.join(OUTPUT_DIR, "run-report.json");

const START_URL = "https://books.toscrape.com/";
const CATALOGUE_PAGES = 3;

const mergeByProductUrl = (records) => {
    const map = new Map();

    for (const record of records) {
        map.set(record.product_url, record);
    }

    return Array.from(map.values());
};

const run = async () => {
    const startedAt = new Date();

    const report = {
        started_at: startedAt.toISOString(),
        finished_at: null,
        duration_ms: 0,
        catalogue_pages: 0,
        detail_pages: 0,
        pages_fetched: 0,
        cache_hits: 0,
        valid_records: 0,
        invalid_records: 0,
        failed_pages: 0
    };

    try {
        await ensureDir(CACHE_DIR);
        await ensureDir(OUTPUT_DIR);

        const fetcher = new PoliteFetcher(CACHE_DIR);
        const invalidRecords = [];
        const validRecords = [];

        const includeFakeUrl = process.argv.includes("--include-fake-url") || process.env.INCLUDE_FAKE_URL === "1";

        const discovery = await discoverCatalogue({
            fetcher,
            startUrl: START_URL,
            maxPages: CATALOGUE_PAGES
        });

        report.catalogue_pages = discovery.cataloguePages;
        report.detail_pages = discovery.uniqueBookUrls.length;

        if (report.catalogue_pages !== 3) {
            console.warn(`Expected 3 catalogue pages but got ${report.catalogue_pages}`);
        }

        if (report.detail_pages !== 60) {
            console.warn(`Expected 60 unique book URLs but got ${report.detail_pages}`);
        }

        const detailTargets = discovery.uniqueBookUrls.map((url) => ({
            url,
            sourcePage: discovery.sourceByBookUrl.get(url)
        }));

        if (includeFakeUrl) {
            detailTargets.push({
                url: "https://books.toscrape.com/catalogue/this-page-should-not-exist/index.html",
                sourcePage: "test://fake-url"
            });
        }

        for (const target of detailTargets) {
            try {
                const html = await fetcher.fetchHtml(target.url, {
                    cacheKey: `detail-${safeFilenameFromUrl(target.url)}.html`
                });

                const raw = parseBookDetail({
                    html,
                    productUrl: target.url,
                    sourcePage: target.sourcePage
                });

                const normalized = normalizeRecord(raw);
                const validation = validateRecord(normalized);

                if (validation.success) {
                    validRecords.push(validation.data);
                } else {
                    invalidRecords.push({
                        url: target.url,
                        record: normalized,
                        reason: validation.reason
                    });
                }
            } catch (error) {
                report.failed_pages += 1;
                invalidRecords.push({
                    url: target.url,
                    record: {},
                    reason: error.message
                });
                console.error(`FAILED ${target.url} -> ${error.message}`);
            }
        }

        const dedupedCurrentRun = mergeByProductUrl(validRecords);
        const existingRecords = await readJsonIfExists(BOOKS_FILE, []);
        const mergedRecords = mergeByProductUrl([...existingRecords, ...dedupedCurrentRun]);

        report.pages_fetched = fetcher.stats.pagesFetched;
        report.cache_hits = fetcher.stats.cacheHits;
        report.valid_records = mergedRecords.length;
        report.invalid_records = invalidRecords.length;

        await writeJson(BOOKS_FILE, mergedRecords);
        await writeJson(ERRORS_FILE, invalidRecords);

        console.log(`Stored ${report.valid_records} valid records`);
        console.log(`Stored ${report.invalid_records} invalid records`);
    } catch (error) {
        console.error(`SCRAPER ERROR: ${error.message}`);
        report.invalid_records += 1;
    } finally {
        const finishedAt = new Date();
        report.finished_at = finishedAt.toISOString();
        report.duration_ms = finishedAt.getTime() - startedAt.getTime();

        await writeJson(REPORT_FILE, report);
        console.log("Run report written to output/run-report.json");
    }
};

run();
