/** @import { JsonValue } from './types' */
/** @import { RequestOptions, ResponseResult, SearchParamsObject, RequestOptionsNext } from './types' */
const { IncomingMessage } = require("node:http");

const KB = 1024;
const MB = KB * 1024;
const GB = MB * 1024;
const MEMORY_SIZE = {
    KB,
    MB,
    GB,
};

/**
 * @param {SearchParamsObject} obj
 * @returns {URLSearchParams}
 */
function buildSearchParams(obj, params = new URLSearchParams()) {
    /**
     * @param {SearchParamsObject} object
     * @param {string} prefix
     */
    function append(object, prefix = "") {
        for (const [key, value] of Object.entries(object)) {
            const paramKey = prefix ? `${prefix}[${key}]` : key;

            if (value == null) continue;

            if (typeof value === "object" && !Array.isArray(value)) {
                append(value, paramKey);
            } else if (Array.isArray(value)) {
                for (const item of value) {
                    if (item != null) {
                        params.append(paramKey, String(item));
                    }
                }
            } else {
                params.append(paramKey, String(value));
            }
        }
    }

    append(obj);

    return params;
}

function safeParse(text = "") {
    try {
        /** @type {JsonValue} */
        const body = JSON.parse(text);
        const isJson = true;

        return { body, isJson };
    } catch {
        return { body: text };
    }
}

/**
 *
 * @param {RequestOptions} requestOptions
 */
function resolveUrl(requestOptions) {
    let url = requestOptions.path;

    if (requestOptions.baseUrl) {
        if (url[0] === "/") url = url.slice(1);

        url = `${requestOptions.baseUrl}/${url}`;
    }

    const urlObj = new URL(url);

    if (requestOptions.search) {
        urlObj.search += buildSearchParams(requestOptions.search, urlObj.searchParams);
    }

    return urlObj;
}

/**
 *
 * @param {RequestOptions} requestOptions
 * @param {RequestOptionsNext} nextOptions
 * @param {IncomingMessage} res
 * @param {boolean} success
 * @param {ResponseResult['body']} [body]
 * @param {ResponseResult['isJson']} [isJson]
 * @param {ResponseResult['verbose']} [verbose]
 * @returns
 */
function buildResponse(requestOptions, nextOptions, res, success, body, isJson, verbose) {
    return {
        success,
        status: res.statusCode ?? -1,
        headers: res.headers,
        body,
        isJson,
        requestOptions,
        nextOptions,
        verbose,
    };
}

/**
 * @param {import('node:http').IncomingMessage} res
 * @param {number} maxSize
 * @returns {Promise<Buffer>}
 */
function collectResponse(res, maxSize = MEMORY_SIZE.MB) {
    return new Promise((resolve, reject) => {
        const contentLength = Number(res.headers["content-length"]);

        if (Number.isFinite(contentLength) && contentLength > maxSize) {
            res.destroy(new Error("Response size limit exceeded"));
            return;
        }

        /** @type {Buffer[]} */
        const chunks = [];

        let totalSize = 0;

        res.on("data", (chunk) => {
            totalSize += chunk.length;

            if (totalSize > maxSize) {
                res.destroy(new Error("Response size limit exceeded"));
                return;
            }

            chunks.push(chunk);
        });

        res.on("end", () => {
            resolve(Buffer.concat(chunks, totalSize));
        });

        res.on("error", reject);
    });
}

module.exports = { MEMORY_SIZE, buildSearchParams, safeParse, resolveUrl, buildResponse, collectResponse };
