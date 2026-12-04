/** @import { RequestHandler, RequestOptions, RequestOptionsNext } from './types' */
export = handleRequest;
import type { RequestHandler, RequestOptions } from './types';
/**
 * @param {RequestOptions} requestOptions
 * @param {RequestHandler} responseHandler
 */
declare function handleRequest(requestOptions: RequestOptions, responseHandler: RequestHandler): Promise<any>;
