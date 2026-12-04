import { IncomingHttpHeaders, IncomingMessage } from "node:http";

export type SearchParamsValue = string | number | boolean | null | undefined | SearchParamsObject | SearchParamsValue[];

export interface SearchParamsObject {
    [key: string]: SearchParamsValue;
}

interface RequestOptionsBase {
    headers?: Record<string, string> | Headers;
    search?: SearchParamsObject;
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD";
    path: string;
    baseUrl?: string;
    timeoutMs?: number;
    maxRedirects?: number;

    limit?: {
        responseSizeSuccess?: number;
        responseSizeError?: number;
    };

    unsafe?: {
        allowHttpDowngrade?: boolean;
    };
}

interface RequestOptionsJson extends RequestOptionsBase {
    contentType?: "json";
    body?: object;
}

interface RequestOptionsUrlEncoded extends RequestOptionsBase {
    contentType: "urlencoded";
    body?: SearchParamsObject;
}

export type RequestOptions = RequestOptionsJson | RequestOptionsUrlEncoded;
export type RequestOptionsNext = RequestOptions & Required<Pick<RequestOptions, "method" | "limit">>;

export type ResponseMessage = { res: IncomingMessage; nextOptions: RequestOptionsNext; isMessage: true };

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface ResponseResult {
    success: boolean;
    status: number;
    headers: IncomingHttpHeaders;
    body?: JsonValue;
    isJson?: boolean;
    requestOptions: RequestOptions;
    nextOptions: RequestOptionsNext;

    verbose?: string[];
}
