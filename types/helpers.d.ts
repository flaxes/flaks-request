declare const _exports: {
    MEMORY_SIZE: {
        KB: number;
        MB: number;
        GB: number;
    };
    buildSearchParams: typeof buildSearchParams;
    safeParse: typeof safeParse;
    resolveUrl: typeof resolveUrl;
    buildResponse: typeof buildResponse;
    collectResponse: typeof collectResponse;
};
export = _exports;
import type { JsonValue } from './types';
import type { RequestOptions, ResponseResult, SearchParamsObject, RequestOptionsNext } from './types';
import { IncomingMessage } from "node:http";
/**
 * @param {SearchParamsObject} obj
 * @returns {URLSearchParams}
 */
declare function buildSearchParams(obj: SearchParamsObject, params?: import("node:url").URLSearchParams): URLSearchParams;
declare function safeParse(text?: string): {
    body: JsonValue;
    isJson: boolean;
} | {
    isJson?: undefined;
    body: string;
};
/**
 *
 * @param {RequestOptions} requestOptions
 */
declare function resolveUrl(requestOptions: RequestOptions): import("node:url").URL;
/**
 *
 * @param {RequestOptions} requestOptions
 * @param {RequestOptionsNext} nextOptions
 * @param {IncomingMessage} res
 * @param {boolean} success
 * @param {ResponseResult['body']} [body]
 * @param {ResponseResult['isJson']} [isJson]
 * @param {ResponseResult['verbose']} [verbose]
 * @returns
 */
declare function buildResponse(requestOptions: RequestOptions, nextOptions: RequestOptionsNext, res: IncomingMessage, success: boolean, body?: ResponseResult['body'], isJson?: ResponseResult['isJson'], verbose?: ResponseResult['verbose']): {
    success: boolean;
    status: number;
    headers: import("node:http").IncomingHttpHeaders;
    body: JsonValue | undefined;
    isJson: boolean | undefined;
    requestOptions: RequestOptions;
    nextOptions: RequestOptionsNext;
    verbose: string[] | undefined;
};
/**
 * @param {import('node:http').IncomingMessage} res
 * @param {number} maxSize
 * @returns {Promise<Buffer>}
 */
declare function collectResponse(res: import('node:http').IncomingMessage, maxSize?: number): Promise<Buffer>;
