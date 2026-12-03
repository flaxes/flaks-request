/** @import { RequestHandler, RequestOptions } from './types' */

const https = require("node:https");
const http = require("node:http");
const { resolveUrl, safeParse, buildResponse } = require("./helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 * @param {RequestHandler} responseHandler
 */
function handleRequest(requestOptions, responseHandler) {
    const { timeoutMs = 40e3 } = requestOptions;
    const maxRedirects = requestOptions.maxRedirects ?? 2;

    requestOptions.headers ??= {};
    const { headers } = requestOptions;

    /** @type {string[]} */
    const redirectUrls = [];

    /** @type {string | undefined} */
    let bodyData;

    if (requestOptions.json !== undefined) {
        bodyData = JSON.stringify(requestOptions.json);
        headers["Content-Length"] = Buffer.byteLength(bodyData).toString();
        headers["Content-Type"] = "application/json";
    }

    return doRequest(resolveUrl(requestOptions));

    /**
     *
     * @param {string} url
     * @param {number} redirectCounter
     * @returns
     */
    function doRequest(url, redirectCounter = 0, nextOptions = requestOptions) {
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
                    reject(new Error("Too many redirects"));
                    return;
                }

                const nextUrl = new URL(res.headers.location, url);

                nextOptions = {
                    ...nextOptions,
                    headers: { ...nextOptions.headers },
                };

                const clearOptions = () => {
                    nextOptions.method = "GET";
                    if (!nextOptions.headers) return;

                    delete nextOptions.headers["Content-Length"];
                    delete nextOptions.headers["Content-Type"];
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

                doRequest(nextUrl.href, redirectCounter + 1, nextOptions)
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
        const isHttps = url.startsWith("https://");
        parsed.port ??= (isHttps ? 443 : 80).toString();

        if (requestOptions.search) {
            const search = new URLSearchParams(requestOptions.search);
            if (parsed.search.length) parsed.search += "&";

            parsed.search += search.toString();
        }

        /** @type {https.RequestOptions | http.RequestOptions} */
        const options = {
            ...requestOptions,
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

        if (bodyData) {
            req.write(bodyData);
        }

        req.end();

        return promise;
    }
}

module.exports = handleRequest;
