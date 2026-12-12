"use strict";
(() => {
  const status = document.getElementById("status");
  const connection = /^#([1-9][0-9]{0,4})\/([A-Za-z0-9_-]{43})$/.exec(location.hash);
  if (!connection || Number(connection[1]) > 65535) {
    status.textContent = "Run qoj login --with-browser or open the connection link from your terminal.";
    return;
  }
  history.replaceState(null, "", location.pathname);
  const exchange = VpCliBridge(connection[1], connection[2], () => {
    status.textContent = "Connected. Follow the instructions in your terminal.";
  });
  exchange().catch(() => {
    status.textContent = "The terminal connection has closed. You can close this tab.";
  });
})();
