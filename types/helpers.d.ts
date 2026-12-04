declare const _exports: {
    buildSearchParams: typeof buildSearchParams;
    safeParse: typeof safeParse;
    resolveUrl: typeof resolveUrl;
    buildResponse: typeof buildResponse;
};
export = _exports;
import type { JsonValue } from './types';
import type { RequestOptions, RequestResponse, SearchParamsObject } from './types';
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
declare function resolveUrl(requestOptions: RequestOptions): string;
/**
 *
 * @param {RequestOptions} requestOptions
 * @param {IncomingMessage} res
 * @param {RequestResponse['body']} [body]
 * @param {RequestResponse['isJson']} [isJson]
 * @param {RequestResponse['verbose']} [verbose]
 * @returns
 */
declare function buildResponse(requestOptions: RequestOptions, res: IncomingMessage, success?: boolean, body?: RequestResponse['body'], isJson?: RequestResponse['isJson'], verbose?: RequestResponse['verbose']): {
    success: boolean;
    status: number;
    headers: import("node:http").IncomingHttpHeaders;
    body: JsonValue | undefined;
    isJson: boolean | undefined;
    requestOptions: RequestOptions;
    verbose: string[] | undefined;
};
