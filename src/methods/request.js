/** @import { RequestOptions, RequestResponse } from '../types' */

const handleRequest = require("../handle-request");
const { safeParse, buildResponse } = require("../helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<RequestResponse>}
 */
async function request(requestOptions) {
    return handleRequest(requestOptions, (res, resolve, reject) => {
        /** @type {Buffer[]} */
        const chunks = [];

        res.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
        res.on("error", reject);

        res.on("end", () => {
            const text = Buffer.concat(chunks).toString();
            const json = safeParse(text);

            resolve(buildResponse(requestOptions, res, true, json.body, json.isJson));
        });
    });
}

module.exports = request;
