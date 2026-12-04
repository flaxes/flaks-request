/** @import { RequestOptions, ResponseResult } from '../types' */
export = request;
import type { RequestOptions, ResponseResult } from '../types';
/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<ResponseResult>}
 */
declare function request(requestOptions: RequestOptions): Promise<ResponseResult>;
