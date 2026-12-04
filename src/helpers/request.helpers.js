/** @import { RequestOptions, SearchParamsObject, RequestOptionsNext } from '../types' */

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

/**
 * @param {RequestOptionsNext} nextOptions
 * @param {Headers} headers
 * @returns {string | undefined}
 */
function prepareBodyData(nextOptions, headers) {
    /** @type {string | undefined} */
    let bodyData;

    const setHeader = (key = "", value = "") => {
        if (!headers.has(key)) {
            headers.set(key, value);
        }
    };

    if (nextOptions.body !== undefined) {
        nextOptions.contentType ??= nextOptions.method !== "GET" ? "json" : "urlencoded";

        if (nextOptions.contentType === "json") {
            bodyData = JSON.stringify(nextOptions.body);
            setHeader("Content-Type", "application/json");
        } else if (nextOptions.contentType === "urlencoded") {
            bodyData = buildSearchParams(nextOptions.body).toString();
            setHeader("Content-Type", "application/x-www-form-urlencoded");
        } else {
            throw new Error(`Unknown contentType provided - "${nextOptions.contentType}"`);
        }

        setHeader("Content-Length", Buffer.byteLength(bodyData).toString());
    }

    return bodyData;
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

module.exports = { MEMORY_SIZE, prepareBodyData, buildSearchParams, resolveUrl };
