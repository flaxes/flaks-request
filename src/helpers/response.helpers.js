/** @import { JsonValue, RequestOptions, RequestResponse, RequestOptionsNext } from '../types' */
const { IncomingMessage } = require("node:http");
const { MEMORY_SIZE } = require("./request.helpers");

/**
 * Resolve redirect response.
 *
 * @param {import('node:http').IncomingMessage} res
 * @param {URL} currentUrl
 * @param {RequestOptionsNext} nextOptions
 * @param {Headers} headers
 * @param {string | undefined} bodyData
 */
function resolveRedirect(res, currentUrl, nextOptions, headers, bodyData) {
    const status = res.statusCode ?? 0;
    const { method } = nextOptions;

    if (![301, 302, 303, 307, 308].includes(status) || !res.headers.location) {
        return;
    }

    const nextUrl = new URL(res.headers.location, currentUrl);

    if (currentUrl.protocol === "https:" && nextUrl.protocol !== "https:") {
        if (!nextOptions?.unsafe?.allowHttpDowngrade) {
            throw new Error("HTTPS downgrade redirect is not allowed");
        }
    }

    const shouldChangeToGet =
        (status === 303 && method !== "HEAD" && method !== "GET") || ([301, 302].includes(status) && method === "POST");

    if (shouldChangeToGet) {
        nextOptions.method = "GET";
        bodyData = undefined;

        headers.delete("Content-Length");
        headers.delete("Content-Type");
    }

    if (currentUrl.origin !== nextUrl.origin) {
        headers.delete("Authorization");
        headers.delete("Cookie");
        headers.delete("Proxy-Authorization");
        headers.delete("Host");
        headers.delete("X-API-Key");
    }

    return {
        nextUrl,
        bodyData,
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
 * @param {RequestOptionsNext} nextOptions
 * @param {string[]} redirectUrls
 * @param {import('node:http').IncomingMessage} res
 * @param {(response: RequestResponse) => unknown}
 * @param {(err: Error) => unknown} reject
 * @returns
 */
function handleRequestError(requestOptions, nextOptions, redirectUrls, res, resolve, reject) {
    return collectResponse(res, nextOptions.limit.responseSizeError)
        .then((text) => {
            const verbose = [`Status:${res.statusCode}`];

            if (redirectUrls.length) {
                verbose.push(`\nRedirects:\n${redirectUrls.join("\n")}`);
            }

            verbose.push(`\nReq:${JSON.stringify(requestOptions, null, 2)}`);
            verbose.push(`\nBody:\n${text}`);

            const json = safeParse(text.toString());

            resolve(buildResponse(requestOptions, nextOptions, res, false, json.body, json.isJson, verbose));
        })
        .catch(reject);
}

/**
 *
 * @param {RequestOptions} requestOptions
 * @param {RequestOptionsNext} nextOptions
 * @param {IncomingMessage} res
 * @param {RequestResponse['body']} [body]
 * @param {RequestResponse['isJson']} [isJson]
 * @param {RequestResponse['verbose']} [verbose]
 * @returns {RequestResponse}
 */
function buildResponse(requestOptions, nextOptions, res, success = true, body, isJson, verbose) {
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

module.exports = { resolveRedirect, collectResponse, safeParse, handleRequestError, buildResponse };
