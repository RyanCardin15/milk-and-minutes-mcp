#!/usr/bin/env node

import {
  createStdioBridge,
  DEFAULT_MCP_URL,
  DEFAULT_PROTOCOL_VERSION,
  PACKAGE_VERSION,
} from "../src/bridge.mjs";

const args = process.argv.slice(2);

if (args.includes("--version") || args.includes("-v")) {
  process.stdout.write(`milk-and-minutes-mcp ${PACKAGE_VERSION}\n`);
  process.exit(0);
}

if (args.includes("--help") || args.includes("-h")) {
  process.stdout.write(
    [
      `milk-and-minutes-mcp v${PACKAGE_VERSION}`,
      "",
      "Zero-dependency stdio MCP bridge for the Milk & Minutes Public Calculators MCP server.",
      "",
      "Environment variables:",
      `  MILK_AND_MINUTES_MCP_URL               Remote MCP endpoint (default: ${DEFAULT_MCP_URL})`,
      `  MILK_AND_MINUTES_MCP_PROTOCOL_VERSION  MCP-Protocol-Version header (default: ${DEFAULT_PROTOCOL_VERSION})`,
      "",
      "Options:",
      "  -h, --help      Display this usage summary",
      "  -v, --version   Display package version",
      "",
    ].join("\n")
  );
  process.exit(0);
}

const endpointUrl = process.env.MILK_AND_MINUTES_MCP_URL || DEFAULT_MCP_URL;
const protocolVersion =
  process.env.MILK_AND_MINUTES_MCP_PROTOCOL_VERSION || DEFAULT_PROTOCOL_VERSION;

const bridge = createStdioBridge({
  endpointUrl,
  protocolVersion,
  stdin: process.stdin,
  stdout: process.stdout,
  stderr: process.stderr,
});

const shutdown = async () => {
  await bridge.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await bridge.start();
