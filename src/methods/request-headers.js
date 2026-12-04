/** @import { RequestOptions, RequestResponse } from '../types' */

const handleRequest = require("../handle-request");
const { buildResponse } = require("../helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<RequestResponse>}
 *
 */
function requestHeaders(requestOptions) {
    return handleRequest(requestOptions, (res, nextOptions, resolve) => {
        res.destroy();

        resolve(buildResponse(requestOptions, nextOptions, res));
    });
}

module.exports = requestHeaders;
