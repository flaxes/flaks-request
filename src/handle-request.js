/** @import { RequestHandler, RequestOptions, RequestOptionsNext } from './types' */

const https = require("node:https");
const http = require("node:http");
const { resolveUrl } = require("./helpers");
const { handleRequestError, resolveRedirect } = require("./helpers/response.helpers");
const { prepareBodyData } = require("./helpers/request.helpers");

/**
 * @param {RequestOptions} requestOptions
 * @param {RequestHandler} responseHandler
 */
function handleRequest(requestOptions, responseHandler) {
    const { timeoutMs = 40e3, maxRedirects = 2 } = requestOptions;

    const reqHeaders = new Headers(requestOptions.headers);

    /** @type {RequestOptionsNext} */
    const nextOptions = {
        // Defaults
        method: "GET",
        limit: {},
        // Custom
        ...requestOptions,
    };

    nextOptions;

    const bodyData = prepareBodyData(nextOptions, reqHeaders);

    /** @type {string[]} */
    const redirectUrls = [];

    return doRequest(resolveUrl(requestOptions), 0, nextOptions, reqHeaders, bodyData);

    /**
     * @param {URL} url
     * @param {number} redirectCounter
     * @param {RequestOptionsNext} nextOptions
     * @param {Headers} headers
     * @param {string | undefined} bodyData
     */
    function doRequest(url, redirectCounter, nextOptions, headers, bodyData) {
        const { promise, reject, resolve } = Promise.withResolvers();

        /** @param {http.IncomingMessage} res */
        const cb = (res) => {
            const status = res.statusCode ?? 0;

            if (redirectCounter) {
                redirectUrls.push(url.href);
            }

            const redirect = resolveRedirect(res, url, nextOptions, headers, bodyData);

            if (redirect) {
                res.resume();

                if (redirectCounter >= maxRedirects) {
                    return reject(new Error("Too many redirects"));
                }

                doRequest(redirect.nextUrl, redirectCounter + 1, nextOptions, headers, redirect.bodyData)
                    .then(resolve)
                    .catch(reject);

                return;
            }

            if (status < 200 || status >= 300) {
                return handleRequestError(requestOptions, nextOptions, redirectUrls, res, resolve, reject);
            }

            return responseHandler(res, nextOptions, resolve, reject);
        };

        const parsed = new URL(url);
        const isHttps = parsed.protocol === "https:";

        /** @type {https.RequestOptions | http.RequestOptions} */
        const options = {
            ...nextOptions,
            headers: Object.fromEntries(headers),
            protocol: parsed.protocol,
            hostname: parsed.hostname,
            path: parsed.pathname + parsed.search,
            port: parsed.port || undefined,
        };

        // @ts-ignore
        const req = isHttps ? https.request(options, cb) : http.request(options, cb);

        req.setTimeout(timeoutMs, () => {
            req.destroy(new Error("REQUEST_TIMEDOUT"));
        });

        req.on("error", reject);

        if (bodyData !== undefined && nextOptions.method !== "GET" && nextOptions.method !== "HEAD") {
            req.write(bodyData);
        }

        req.end();

        return promise;
    }
}

module.exports = handleRequest;
