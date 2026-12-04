/** @import { RequestOptions, RequestResponse } from '../types' */

const handleRequest = require("../handle-request");
const { safeParse, buildResponse, collectResponse } = require("../helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<RequestResponse>}
 */
async function request(requestOptions) {
    return handleRequest(requestOptions, (res, nextOptions, resolve, reject) => {
        collectResponse(res, nextOptions.limit.responseSizeSuccess)
            .then((text) => {
                const json = safeParse(text.toString());

                resolve(buildResponse(requestOptions, nextOptions, res, true, json.body, json.isJson));
            })
            .catch(reject);
    });
}

module.exports = request;
