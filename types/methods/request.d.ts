/** @import { RequestOptions, RequestResponse } from '../types' */
export = request;
import type { RequestOptions, RequestResponse } from '../types';
/**
 *
 * @param {RequestOptions} requestOptions
 *
 * @returns {Promise<RequestResponse>}
 */
declare function request(requestOptions: RequestOptions): Promise<RequestResponse>;
