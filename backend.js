const http = require("http");
const port = Number(process.argv[2]);

http.createServer((req, res) => {
  res.end(`hello from server ${port}\n`);
}).listen(port, () => console.log(`Server running on :${port}`));