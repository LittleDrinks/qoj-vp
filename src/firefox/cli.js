"use strict";
(() => {
  const status = document.getElementById("status");
  const connection = /^#([1-9][0-9]{0,4})\/([A-Za-z0-9_-]{43})$/.exec(location.hash);
  if (!connection || Number(connection[1]) > 65535) {
    status.textContent = "Run qoj login --with-browser or open the connection link from your terminal.";
    return;
  }
  history.replaceState(null, "", location.pathname);
  const endpoint = `http://127.0.0.1:${connection[1]}`;
  const headers = {Authorization: `Bearer ${connection[2]}`};
  const reads = /^\/(?:contest\/\d+(?:\/submissions)?\/?|submission\/\d+\/?|login\/?)?$/;
  const problem = /^\/contest\/\d+\/problem\/\d+(?:\/statement\/[a-z0-9_-]+)?\/?$/i;
  const uploadFields = ["_token", "answer_answer_upload_type", "answer_answer_language", "submit-answer"];
  const task = {method: "qoj_submit"};
  let dispatched = false;

  async function run(job) {
    const {request} = job;
    const url = new URL(request.url);
    if (url.origin !== "https://qoj.ac" || url.username || url.password || url.hash) throw new Error("QOJ origin required");
    if (request.method === "GET" && (reads.test(url.pathname) || problem.test(url.pathname))) {
      return VpTransport.http({method: "GET", url: url.href, allowRedirects: false, timeoutMs: request.timeoutMs}, task);
    }
    if (request.method !== "POST" || dispatched || !problem.test(url.pathname) ||
        !request.files || request.files.length !== 1 || request.files[0].field !== "answer_answer_file") {
      throw new Error("Invalid submission");
    }
    const data = Object.fromEntries(uploadFields.map(key => [key, request.data?.[key]]));
    if (Object.values(data).some(value => typeof value !== "string") ||
        data["answer_answer_upload_type"] !== "file" || data["submit-answer"] !== "answer") {
      throw new Error("Invalid submission form");
    }
    dispatched = true;
    const {filename, contentsBase64} = request.files[0];
    return VpTransport.http({method: "POST", url: url.href, data, allowRedirects: false, timeoutMs: request.timeoutMs,
      files: [{field: "answer_answer_file", contentType: "text/plain", filename, contentsBase64}]}, task);
  }

  async function exchange() {
    while (true) {
      const next = await fetch(endpoint + "/next", {method: "POST", headers, redirect: "error", credentials: "omit"});
      if (!next.ok) throw new Error("Connection rejected");
      status.textContent = "Connected. Follow the instructions in your terminal.";
      if (next.status === 204) continue;
      const job = await next.json();
      const reply = {id: job.id};
      try { reply.response = await run(job); }
      catch (_) { reply.error = true; }
      const result = await fetch(endpoint + "/result", {method: "POST", headers, redirect: "error",
        credentials: "omit", body: JSON.stringify(reply)});
      if (!result.ok) throw new Error("Result rejected");
    }
  }
  exchange().catch(() => {
    status.textContent = "The terminal connection has closed. You can close this tab.";
  });
})();
