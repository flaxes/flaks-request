/** @import { RequestHandler, RequestOptions } from './types' */

const https = require("node:https");
const http = require("node:http");
const { resolveUrl, safeParse, buildResponse, buildSearchParams } = require("./helpers");

/**
 *
 * @param {RequestOptions} nextOptions
 * @param {Headers} headers
 */
function prepareBodyData(nextOptions, headers) {
    /** @type {string | undefined} */
    let bodyData;

    const setHeader = (key = "", value = "") => {
        if (headers.has(key)) return;

        headers.set(key, value);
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
}

/**
 *
 * @param {RequestOptions} requestOptions
 * @param {RequestHandler} responseHandler
 */
function handleRequest(requestOptions, responseHandler) {
    const { timeoutMs = 40e3, maxRedirects = 2 } = requestOptions;
    const reqHeaders = new Headers(requestOptions.headers);
    const nextOptions = { ...requestOptions };
    const bodyData = prepareBodyData(nextOptions, reqHeaders);

    /** @type {string[]} */
    const redirectUrls = [];

    return doRequest(resolveUrl(requestOptions), 0, { ...requestOptions }, reqHeaders);

    /**
     *
     * @param {string} url
     * @param {number} redirectCounter
     * @param {Omit<RequestOptions, 'headers'>} nextOptions
     * @param {Headers} headers
     * @returns
     */
    function doRequest(url, redirectCounter = 0, nextOptions, headers) {
        const { promise, reject, resolve } = Promise.withResolvers();

        /** @param {http.IncomingMessage} res */
        const cb = (res) => {
            const status = res.statusCode ?? 0;

            if (redirectCounter) {
                redirectUrls.push(url);
            }

            // Follow redirects
            if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
                res.resume();

                if (redirectCounter >= maxRedirects) {
                    return reject(new Error("Too many redirects"));
                }

                const nextUrl = new URL(res.headers.location, url);

                const clearOptions = () => {
                    nextOptions.method = "GET";
                    headers.delete("Content-Length");
                    headers.delete("Content-Type");
                };

                /**
                 * Historically:
                 *
                 * GET → 301/302 → GET
                 * HEAD → 301/302 → HEAD
                 * POST → 301/302 → most clients change to GET
                 */
                if (status === 303) {
                    clearOptions();
                } else if ((status === 301 || status === 302) && requestOptions.method?.toUpperCase() === "POST") {
                    clearOptions();
                }

                doRequest(nextUrl.href, redirectCounter + 1, nextOptions, headers)
                    .then(resolve)
                    .catch(reject);

                return;
            }

            if (status < 200 || status >= 300) {
                /** @type {Buffer[]} */
                const chunks = [];

                res.on("data", (chunk) => chunks.push(chunk));

                res.on("end", () => {
                    const text = Buffer.concat(chunks).toString();
                    const verbose = [`Status:${status}`];

                    if (redirectUrls.length) verbose.push(`\nRedirects:\n${redirectUrls.join("\n")}`);
                    verbose.push(`\nReq:${JSON.stringify(requestOptions, null, 2)}`);
                    verbose.push(`\nBody:\n${text}`);

                    const json = safeParse(text);
                    resolve(buildResponse(requestOptions, res, false, json.body, json.isJson, verbose));
                });

                res.on("error", reject);
                return;
            }

            return responseHandler(res, resolve, reject);
        };

        const parsed = new URL(url);
        const isHttps = parsed.protocol === "https:";
        parsed.port ??= (isHttps ? 443 : 80).toString();

        /** @type {https.RequestOptions | http.RequestOptions} */
        const options = {
            ...nextOptions,
            protocol: parsed.protocol,
            hostname: parsed.hostname,
            path: parsed.pathname + parsed.search,
            port: parsed.port,
        };

        // @ts-ignore
        const req = isHttps ? https.request(options, cb) : http.request(options, cb);

        req.setTimeout(timeoutMs, () => {
            req.destroy(new Error("REQUEST_TIMEDOUT"));
        });

        req.on("error", reject);

        if (bodyData !== undefined && nextOptions.method !== "GET") {
            req.write(bodyData);
        }

        req.end();

        return promise;
    }
}

module.exports = handleRequest;
