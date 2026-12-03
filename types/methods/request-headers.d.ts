/** @import { RequestOptions, RequestResponse } from '../types' */
export = requestHeaders;
import type { RequestOptions, RequestResponse } from '../types';
/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<RequestResponse>}
 *
 */
declare function requestHeaders(requestOptions: RequestOptions): Promise<RequestResponse>;
