declare namespace FlaksRequest {
    interface Root {
        request: typeof import("./src/methods/request");
        requestFile: typeof import("./src/methods/request-file");
        requestHeaders: typeof import("./src/methods/request-headers");
        buildSearchParams: (typeof import("./src/helpers"))["buildSearchParams"];
    }
}

declare const Request: FlaksRequest.Root;

export = Request;
