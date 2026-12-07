const http = require("http");

const SERVERS = ["http://localhost:8001", "http://localhost:8002", "http://localhost:8003"];
const healthy = new Set(SERVERS);
let counter = 0;

// The manager walks the floor every 2s: which cashiers are still at their till?
setInterval(() => {
  for (const s of SERVERS) {
    fetch(s + "/health", { signal: AbortSignal.timeout(1000) })
      .then(() => healthy.add(s))
      .catch(() => healthy.delete(s));
  }
}, 2000);

// Round-robin: send each customer to the next open checkout lane
function nextServer() {
  const alive = SERVERS.filter((s) => healthy.has(s));
  return alive.length ? alive[counter++ % alive.length] : null;
}

http.createServer(async (req, res) => {
  // GET only: retrying a POST could charge someone's card twice
  if (req.method !== "GET") { res.writeHead(405); return res.end(); }
  for (let attempt = 0; attempt < SERVERS.length; attempt++) {
    const server = nextServer();
    if (!server) break;
    try {
      const reply = await fetch(server + req.url, { signal: AbortSignal.timeout(2000) });
      res.writeHead(reply.status);
      return res.end(await reply.text());
    } catch {
      healthy.delete(server); // lane closed? mark it now and try the next one
    }
  }
  res.writeHead(503);
  res.end("Service Unavailable");
}).listen(8000, () => console.log("Load balancer on :8000"));