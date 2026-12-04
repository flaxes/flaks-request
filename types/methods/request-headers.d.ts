/** @import { RequestOptions, ResponseResult } from '../types' */
export = requestHeaders;
import type { RequestOptions, ResponseResult } from '../types';
/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<ResponseResult>}
 *
 */
declare function requestHeaders(requestOptions: RequestOptions): Promise<ResponseResult>;
