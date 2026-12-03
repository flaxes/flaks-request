/** @import { RequestOptions, RequestResponse } from '../types' */
export = requestFile;
import type { RequestOptions, RequestResponse } from '../types';
import { WriteStream } from "node:fs";
/**
 *
 * @param {RequestOptions} requestOptions
 * @param {WriteStream} stream
 *
 * @returns {Promise<RequestResponse>}
 *
 */
declare function requestFile(requestOptions: RequestOptions, stream: WriteStream): Promise<RequestResponse>;
