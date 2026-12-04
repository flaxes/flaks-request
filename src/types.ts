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

export type RequestHandler = (
    res: IncomingMessage,
    resolve: (value: RequestResponse) => void,
    reject: (err: Error) => void,
) => void;

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface RequestResponse {
    success?: boolean;
    status: number;
    headers: IncomingHttpHeaders;
    body?: JsonValue;
    isJson?: boolean;
    requestOptions: RequestOptionsBase;

    verbose?: string[];
}
