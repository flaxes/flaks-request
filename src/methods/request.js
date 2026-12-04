/** @import { RequestOptions, ResponseResult } from '../types' */

const handleRequest = require("../handle-request");
const { safeParse, buildResponse, collectResponse } = require("../helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<ResponseResult>}
 */
async function request(requestOptions) {
    const messageOrResponse = await handleRequest(requestOptions);
    if ("success" in messageOrResponse) {
        return messageOrResponse;
    }

    const { res, nextOptions } = messageOrResponse;

    const text = await collectResponse(res, nextOptions.limit.responseSizeSuccess);
    const json = safeParse(text.toString());

    return buildResponse(requestOptions, nextOptions, res, true, json.body, json.isJson);
}

module.exports = request;
