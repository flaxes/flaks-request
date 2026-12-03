const { buildSearchParams } = require("./helpers");
const request = require("./methods/request");
const requestFile = require("./methods/request-file");
const requestHeaders = require("./methods/request-headers");

module.exports = { request, requestHeaders, requestFile, buildSearchParams };
