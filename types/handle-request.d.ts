/** @import { RequestOptions, RequestOptionsNext, ResponseMessage, ResponseResult } from './types' */
export = handleRequest;
import type { RequestOptions, ResponseMessage, ResponseResult } from './types';
/**
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<ResponseMessage | ResponseResult>}
 *
 */
declare function handleRequest(requestOptions: RequestOptions): Promise<ResponseMessage | ResponseResult>;
