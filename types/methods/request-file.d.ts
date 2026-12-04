/** @import { RequestOptions, ResponseResult } from '../types' */
export = requestFile;
import type { RequestOptions, ResponseResult } from '../types';
import { WriteStream } from "node:fs";
/**
 *
 * @param {RequestOptions} requestOptions
 * @param {WriteStream} stream
 *
 * @returns {Promise<ResponseResult>}
 *
 */
declare function requestFile(requestOptions: RequestOptions, stream: WriteStream): Promise<ResponseResult>;
