const cheerio = require("cheerio");

const { normalizeWhitespace } = require("./utils");

const parseRatingText = ($) => {
    const className = $("p.star-rating").attr("class") || "";
    const parts = className.split(/\s+/).filter(Boolean);
    const ratingWord = parts.find((part) => part !== "star-rating");
    return ratingWord || "Unknown";
};

const parseBookDetail = ({ html, productUrl, sourcePage }) => {
    const $ = cheerio.load(html);

    const title = normalizeWhitespace($("div.product_main h1").text());
    const priceText = normalizeWhitespace($("div.product_main p.price_color").first().text());
    const availabilityText = normalizeWhitespace($("div.product_main p.availability").first().text());
    const ratingText = parseRatingText($);

    const descriptionNode = $("#product_description").next("p");
    const descriptionText = normalizeWhitespace(descriptionNode.text());
    const description = descriptionText === "" ? null : descriptionText;

    return {
        title,
        product_url: productUrl,
        price_text: priceText,
        availability_text: availabilityText,
        rating_text: ratingText,
        description,
        source_page: sourcePage,
        fetched_at: new Date().toISOString()
    };
};

module.exports = {
    parseBookDetail
};
