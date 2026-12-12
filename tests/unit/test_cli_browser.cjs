"use strict";

const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const {test} = require("node:test");
const vm = require("node:vm");

test("terminal relay handles localized problem forms, rejects foreign origins and sends one upload", async () => {
  const url = "https://qoj.ac/contest/2160/problem/12444/statement/zh_cn";
  const upload = {url, method: "POST", data: {_token: "fixture", answer_answer_upload_type: "file",
    answer_answer_language: "C++20", "submit-answer": "answer"},
    files: [{field: "answer_answer_file", filename: "a.cpp", contentsBase64: "YQ=="}]};
  const jobs = [{url, method: "GET"}, upload, upload, {...upload, url: url.replace("qoj.ac", "example.org")}];
  const replies = [];
  const browserRequests = [];
  const timeout = AbortSignal.timeout(2000);
  const complete = new Promise((resolve, reject) => {
    timeout.addEventListener("abort", () => reject(new Error("The relay did not complete")), {once: true});
    const context = {
      URL, location: {hash: "#12000/" + "a".repeat(43), pathname: "/cli.html"},
      history: {replaceState() {}}, document: {getElementById() { return {}; }},
      VpTransport: {async http(request) {
        browserRequests.push(request);
        return {status: request.method === "GET" ? 200 : 302};
      }},
      async fetch(address, options) {
        assert.match(address, /^http:\/\/127\.0\.0\.1:12000\/(next|result)$/);
        assert.equal(options.headers.Authorization, "Bearer " + "a".repeat(43));
        assert.equal(options.credentials, "omit");
        if (address.endsWith("/next")) {
          const request = jobs.shift();
          if (!request) {
            resolve();
            return {ok: false};
          }
          return {ok: true, status: 200, json: async () => ({id: jobs.length, request})};
        }
        replies.push(JSON.parse(options.body));
        return {ok: true, status: 204};
      }
    };
    vm.createContext(context);
    for (const script of ["cli-bridge.js", "cli.js"]) {
      vm.runInContext(readFileSync(path.join(__dirname, "../../src/firefox", script), "utf8"), context);
    }
  });
  await complete;
  assert.deepEqual(browserRequests.map(request => [request.method, request.url]), [["GET", url], ["POST", url]]);
  assert.deepEqual(replies.map(reply => reply.response?.status || reply.error), [200, 302, true, true]);
});
