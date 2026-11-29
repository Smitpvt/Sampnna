// Entry point for Hostinger / cPanel / Phusion Passenger
const path = require("path");
const fs = require("fs");

const distServer = path.join(__dirname, "dist", "server.js");

if (!fs.existsSync(distServer)) {
  console.error("Error: dist/server.js not found. Run 'npm run build' to compile TypeScript first.");
  process.exit(1);
}

module.exports = require(distServer);
