const { createServer } = require('http');
const { createServer: createHttpsServer } = require('https');
const { parse } = require('url');
const next = require('next');
const fs = require('fs');
const path = require('path');

const isDev = (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV);
const app = next({ dev: isDev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  if (isDev) {
    const httpsOptions = {
      key: fs.readFileSync(path.join(process.cwd(), 'certificates', 'localhost-key.pem')),
      cert: fs.readFileSync(path.join(process.cwd(), 'certificates', 'localhost.pem')),
    };

    createHttpsServer(httpsOptions, (req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    }).listen(3000, (err) => {
      if (err) throw err;
      console.log('> Dev server ready on https://localhost:3000');
    });
  } else {
    createServer((req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    }).listen(3000, (err) => {
      if (err) throw err;
      console.log('> Prod server ready on http://localhost:3000');
    });
  }
});
