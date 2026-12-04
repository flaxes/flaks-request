/** @import { RequestOptions, RequestResponse } from '../types' */

const { WriteStream } = require("node:fs");
const { pipeline } = require("node:stream/promises");

const handleRequest = require("../handle-request");
const { buildResponse } = require("../helpers");

/**
 *
 * @param {RequestOptions} requestOptions
 * @param {WriteStream} stream
 *
 * @returns {Promise<RequestResponse>}
 *
 */
function requestFile(requestOptions, stream) {
    return handleRequest(requestOptions, (res, nextOptions, resolve, reject) => {
        pipeline(res, stream)
            .then(() => resolve(buildResponse(requestOptions, nextOptions, res)))
            .catch(reject);
    });
}

module.exports = requestFile;
