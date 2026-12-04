declare const _exports: {
    request: typeof request;
    requestHeaders: typeof requestHeaders;
    requestFile: typeof requestFile;
};
export = _exports;
import request = require("./methods/request");
import requestFile = require("./methods/request-file");
import requestHeaders = require("./methods/request-headers");
