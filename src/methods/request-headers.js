/** @import { RequestOptions, ResponseResult } from '../types' */

const handleRequest = require("../handle-request");
const { buildResponse } = require("../helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<ResponseResult>}
 *
 */
async function requestHeaders(requestOptions) {
    const messageOrResponse = await handleRequest(requestOptions);
    if ("success" in messageOrResponse) {
        return messageOrResponse;
    }

    const { res, nextOptions } = messageOrResponse;

    res.destroy();

    return buildResponse(requestOptions, nextOptions, res, true);
}

module.exports = requestHeaders;
