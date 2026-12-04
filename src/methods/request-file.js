/** @import { RequestOptions, ResponseResult } from '../types' */

const { WriteStream } = require("node:fs");
const { pipeline } = require("node:stream/promises");

const handleRequest = require("../handle-request");
const { buildResponse } = require("../helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 * @param {WriteStream} stream
 *
 * @returns {Promise<ResponseResult>}
 *
 */
async function requestFile(requestOptions, stream) {
    const messageOrResponse = await handleRequest(requestOptions);
    if ("success" in messageOrResponse) {
        return messageOrResponse;
    }

    const { res, nextOptions } = messageOrResponse;
    await pipeline(res, stream);

    return buildResponse(requestOptions, nextOptions, res, true);
}

module.exports = requestFile;
