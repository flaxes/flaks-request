/** @import { JsonValue } from './types' */
/** @import { RequestOptions, RequestResponse, SearchParamsObject } from './types' */
const { IncomingMessage } = require("node:http");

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

    if (requestOptions.search) {
        const urlObj = new URL(url);

        urlObj.search += buildSearchParams(requestOptions.search, urlObj.searchParams);

        url = urlObj.toString();
    }

    return url;
}

/**
 *
 * @param {RequestOptions} requestOptions
 * @param {IncomingMessage} res
 * @param {RequestResponse['body']} [body]
 * @param {RequestResponse['isJson']} [isJson]
 * @param {RequestResponse['verbose']} [verbose]
 * @returns
 */
function buildResponse(requestOptions, res, success = true, body, isJson, verbose) {
    return { success, status: res.statusCode ?? -1, headers: res.headers, body, isJson, requestOptions, verbose };
}

module.exports = { buildSearchParams, safeParse, resolveUrl, buildResponse };
