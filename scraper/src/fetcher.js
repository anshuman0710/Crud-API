const fs = require("fs/promises");
const path = require("path");

const { fileExists, safeFilenameFromUrl, sleep } = require("./utils");

const USER_AGENT = "FlyRankInternship-A9/1.0 (+https://github.com/anshuman0710/Crud-API)";
const DEFAULT_TIMEOUT_MS = Number(process.env.SCRAPER_TIMEOUT_MS) || 10000;
const MIN_DELAY_MS = 500;

class PoliteFetcher {
    constructor(cacheDir) {
        this.cacheDir = cacheDir;
        this.lastRealRequestAt = 0;
        this.stats = {
            pagesFetched: 0,
            cacheHits: 0
        };
    }

    async fetchHtml(url, options = {}) {
        const { cacheKey, attempt = 1 } = options;
        const maxAttempts = 2;
        const cacheFile = path.join(
            this.cacheDir,
            cacheKey || `${safeFilenameFromUrl(url)}.html`
        );

        if (await fileExists(cacheFile)) {
            const html = await fs.readFile(cacheFile, "utf8");
            this.stats.cacheHits += 1;
            console.log(`CACHE HIT ${url} (${Buffer.byteLength(html, "utf8")} bytes)`);
            return html;
        }

        try {
            await this.waitForPoliteDelay();
            const html = await this.fetchFromNetwork(url);
            await fs.writeFile(cacheFile, html, "utf8");
            this.stats.pagesFetched += 1;
            console.log(`FETCH ${url} (${Buffer.byteLength(html, "utf8")} bytes)`);
            return html;
        } catch (error) {
            if (this.shouldRetry(error, attempt, maxAttempts)) {
                console.warn(`RETRY ${url} (attempt ${attempt + 1}/${maxAttempts})`);
                return this.fetchHtml(url, {
                    cacheKey,
                    attempt: attempt + 1
                });
            }

            throw error;
        }
    }

    async waitForPoliteDelay() {
        const now = Date.now();
        const elapsed = now - this.lastRealRequestAt;
        if (elapsed < MIN_DELAY_MS) {
            await sleep(MIN_DELAY_MS - elapsed);
        }
        this.lastRealRequestAt = Date.now();
    }

    async fetchFromNetwork(url) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

        try {
            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "User-Agent": USER_AGENT,
                    "Accept": "text/html"
                },
                signal: controller.signal
            });

            if (!response.ok) {
                const error = new Error(`Request failed with status ${response.status}`);
                error.status = response.status;
                throw error;
            }

            return await response.text();
        } catch (error) {
            if (error.name === "AbortError") {
                const timeoutError = new Error(`Request timed out after ${DEFAULT_TIMEOUT_MS}ms`);
                timeoutError.code = "ETIMEDOUT";
                throw timeoutError;
            }

            throw error;
        } finally {
            clearTimeout(timeout);
        }
    }

    shouldRetry(error, attempt, maxAttempts) {
        if (attempt >= maxAttempts) {
            return false;
        }

        if (error.code === "ETIMEDOUT") {
            return true;
        }

        if (typeof error.status === "number" && error.status >= 500) {
            return true;
        }

        return false;
    }
}

module.exports = {
    PoliteFetcher,
    USER_AGENT,
    DEFAULT_TIMEOUT_MS,
    MIN_DELAY_MS
};
