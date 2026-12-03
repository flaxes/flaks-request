/** @import { JsonValue, SearchParamsObject } from './types' */
/** @import { RequestOptions, RequestResponse } from './types' */
const { IncomingMessage } = require("node:http");

/**
 *
 * @param {SearchParamsObject} obj
 * @param {string} prefix
 * @returns
 */
function buildSearchParams(obj, prefix = "") {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(obj)) {
        const paramKey = prefix ? `${prefix}[${key}]` : key;

        if (value && typeof value === "object" && !Array.isArray(value)) {
            const nested = buildSearchParams(value, paramKey);

            for (const [k, v] of nested.entries()) {
                params.append(k, v);
            }
        } else if (value != null) {
            params.append(paramKey, String(value));
        }
    }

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
        const search = buildSearchParams(requestOptions.search);
        url += `?${search.toString()}`;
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
