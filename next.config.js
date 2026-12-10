const fs = require('fs');
const path = require('path');

const isDev = (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV);
console.log(process.env.NEXT_PUBLIC_REDIRECT_URL, 'NEXT_PUBLIC_REDIRECT_URL');
let serverConfig = {};
if (isDev) {
  const certDir = path.join(process.cwd(), 'certificates');
  const keyFile = path.join(certDir, 'localhost-key.pem');
  const certFile = path.join(certDir, 'localhost.pem');

  if (fs.existsSync(keyFile) && fs.existsSync(certFile)) {
    serverConfig.https = {
      key: fs.readFileSync(keyFile),
      cert: fs.readFileSync(certFile),
    };
  }
  serverConfig.port = 3000;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  server: isDev ? serverConfig : undefined,
  output: 'standalone',
};

module.exports = nextConfig;