// Entry point for Hostinger / cPanel / Phusion Passenger
const path = require("path");
const fs = require("fs");

// In development, load .env files if dotenv is available.
// In production, Hostinger injects environment variables directly into process.env.
if (process.env.NODE_ENV !== "production") {
  try {
    const dotenv = require("dotenv");
    dotenv.config({ path: path.join(__dirname, ".env") });
    dotenv.config({ path: path.join(__dirname, "..", ".env") });
    dotenv.config();
  } catch {
    // Graceful fallback if dotenv is absent
  }
}

const distServer = path.join(__dirname, "dist", "server.js");

if (!fs.existsSync(distServer)) {
  console.error("Error: dist/server.js not found. Run 'npm run build' to compile TypeScript first.");
  process.exit(1);
}

module.exports = require(distServer);
