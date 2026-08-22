const fs = require("fs/promises");
const path = require("path");
const { createHash } = require("crypto");

const ensureDir = async (dirPath) => {
    await fs.mkdir(dirPath, { recursive: true });
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const normalizeWhitespace = (value) => String(value || "").replace(/\s+/g, " ").trim();

const safeFilenameFromUrl = (url) => {
    const parsed = new URL(url);
    const seed = `${parsed.hostname}${parsed.pathname}${parsed.search}`;
    const slug = seed
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase()
        .slice(0, 80);

    const hash = createHash("sha1").update(url).digest("hex").slice(0, 10);
    return `${slug || "page"}-${hash}`;
};

const toAbsoluteUrl = (relativeUrl, baseUrl) => new URL(relativeUrl, baseUrl).href;

const fileExists = async (filePath) => {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
};

const readJsonIfExists = async (filePath, fallbackValue) => {
    if (!(await fileExists(filePath))) {
        return fallbackValue;
    }

    const content = await fs.readFile(filePath, "utf8");
    return JSON.parse(content);
};

const writeJson = async (filePath, data) => {
    await ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
};

module.exports = {
    ensureDir,
    sleep,
    normalizeWhitespace,
    safeFilenameFromUrl,
    toAbsoluteUrl,
    fileExists,
    readJsonIfExists,
    writeJson
};
