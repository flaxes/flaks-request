declare const _exports: {
    resolveRedirect: typeof resolveRedirect;
    collectResponse: typeof collectResponse;
    safeParse: typeof safeParse;
    handleRequestError: typeof handleRequestError;
    buildResponse: typeof buildResponse;
};
export = _exports;
import type { JsonValue, RequestOptions, RequestResponse, RequestOptionsNext } from '../types';
import { IncomingMessage } from "node:http";
/**
 * Resolve redirect response.
 *
 * @param {import('node:http').IncomingMessage} res
 * @param {URL} currentUrl
 * @param {RequestOptionsNext} nextOptions
 * @param {Headers} headers
 * @param {string | undefined} bodyData
 */
declare function resolveRedirect(res: import('node:http').IncomingMessage, currentUrl: URL, nextOptions: RequestOptionsNext, headers: Headers, bodyData: string | undefined): {
    nextUrl: import("node:url").URL;
    bodyData: string | undefined;
} | undefined;
/**
 * @param {import('node:http').IncomingMessage} res
 * @param {number} maxSize
 * @returns {Promise<Buffer>}
 */
declare function collectResponse(res: import('node:http').IncomingMessage, maxSize?: number): Promise<Buffer>;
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
 * @param {RequestOptionsNext} nextOptions
 * @param {string[]} redirectUrls
 * @param {import('node:http').IncomingMessage} res
 * @param {(response: RequestResponse) => unknown}
 * @param {(err: Error) => unknown} reject
 * @returns
 */
declare function handleRequestError(requestOptions: RequestOptions, nextOptions: RequestOptionsNext, redirectUrls: string[], res: import('node:http').IncomingMessage, resolve: (response: RequestResponse) => unknown, reject: (err: Error) => unknown): Promise<unknown>;
/**
 *
 * @param {RequestOptions} requestOptions
 * @param {RequestOptionsNext} nextOptions
 * @param {IncomingMessage} res
 * @param {RequestResponse['body']} [body]
 * @param {RequestResponse['isJson']} [isJson]
 * @param {RequestResponse['verbose']} [verbose]
 * @returns {RequestResponse}
 */
declare function buildResponse(requestOptions: RequestOptions, nextOptions: RequestOptionsNext, res: IncomingMessage, success?: boolean, body?: RequestResponse['body'], isJson?: RequestResponse['isJson'], verbose?: RequestResponse['verbose']): RequestResponse;
