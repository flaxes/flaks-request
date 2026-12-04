/** @import { RequestOptions, SearchParamsObject, RequestOptionsNext } from '../types' */
declare const _exports: {
    MEMORY_SIZE: {
        KB: number;
        MB: number;
        GB: number;
    };
    prepareBodyData: typeof prepareBodyData;
    buildSearchParams: typeof buildSearchParams;
    resolveUrl: typeof resolveUrl;
};
export = _exports;
import type { RequestOptions, SearchParamsObject, RequestOptionsNext } from '../types';
/**
 * @param {SearchParamsObject} obj
 * @returns {URLSearchParams}
 */
declare function buildSearchParams(obj: SearchParamsObject, params?: import("node:url").URLSearchParams): URLSearchParams;
/**
 * @param {RequestOptionsNext} nextOptions
 * @param {Headers} headers
 * @returns {string | undefined}
 */
declare function prepareBodyData(nextOptions: RequestOptionsNext, headers: Headers): string | undefined;
/**
 *
 * @param {RequestOptions} requestOptions
 */
declare function resolveUrl(requestOptions: RequestOptions): import("node:url").URL;
