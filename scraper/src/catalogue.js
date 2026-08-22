const cheerio = require("cheerio");

const { toAbsoluteUrl } = require("./utils");

const extractCatalogueData = (html, pageUrl) => {
    const $ = cheerio.load(html);
    const detailUrls = [];

    $("article.product_pod h3 a").each((_, element) => {
        const relative = $(element).attr("href");
        if (!relative) {
            return;
        }

        const absolute = toAbsoluteUrl(relative, pageUrl);
        detailUrls.push(absolute);
    });

    const nextRelative = $("li.next a").attr("href");
    const nextPageUrl = nextRelative ? toAbsoluteUrl(nextRelative, pageUrl) : null;

    return {
        detailUrls,
        nextPageUrl
    };
};

const discoverCatalogue = async ({ fetcher, startUrl, maxPages }) => {
    const sourceByBookUrl = new Map();
    let fetchUrl = startUrl;

    for (let page = 1; page <= maxPages; page += 1) {
        const sourcePageUrl = page === 1
            ? toAbsoluteUrl("catalogue/page-1.html", startUrl)
            : fetchUrl;

        const html = await fetcher.fetchHtml(fetchUrl, {
            cacheKey: `catalogue-page-${page}.html`
        });

        const { detailUrls, nextPageUrl } = extractCatalogueData(html, fetchUrl);

        for (const bookUrl of detailUrls) {
            if (!sourceByBookUrl.has(bookUrl)) {
                sourceByBookUrl.set(bookUrl, sourcePageUrl);
            }
        }

        if (page < maxPages) {
            if (!nextPageUrl) {
                throw new Error(`Expected next link on catalogue page ${page}`);
            }
            fetchUrl = nextPageUrl;
        }
    }

    return {
        cataloguePages: maxPages,
        uniqueBookUrls: Array.from(sourceByBookUrl.keys()),
        sourceByBookUrl
    };
};

module.exports = {
    discoverCatalogue
};
