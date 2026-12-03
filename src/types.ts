import { IncomingHttpHeaders, IncomingMessage } from "node:http";

/* type SearchParamsValue = string | number | boolean | null | undefined | SearchParamsObject | unknown[];

export interface SearchParamsObject {
    [key: string]: SearchParamsValue;
} */

export interface RequestOptions {
    headers?: Record<string, string>;
    search?: Record<string, string>;
    json?: unknown;
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD";
    path: string;
    baseUrl?: string;
    timeoutMs?: number;
    maxRedirects?: number;
}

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
    requestOptions: RequestOptions;

    verbose?: string[];
}
