const { normalizeWhitespace } = require("./utils");

const parsePrice = (priceText) => {
    const match = String(priceText).match(/([0-9]+(?:\.[0-9]+)?)/);
    return match ? Number(match[1]) : Number.NaN;
};

const normalizeRecord = (raw) => {
    const absoluteProductUrl = new URL(raw.product_url).href;
    const absoluteSourcePage = new URL(raw.source_page).href;

    return {
        title: normalizeWhitespace(raw.title),
        product_url: absoluteProductUrl,
        price_text: normalizeWhitespace(raw.price_text),
        price_gbp: parsePrice(raw.price_text),
        availability_text: normalizeWhitespace(raw.availability_text),
        rating_text: normalizeWhitespace(raw.rating_text),
        description: raw.description === null ? null : normalizeWhitespace(raw.description),
        source_page: absoluteSourcePage,
        fetched_at: raw.fetched_at
    };
};

module.exports = {
    normalizeRecord,
    parsePrice
};
