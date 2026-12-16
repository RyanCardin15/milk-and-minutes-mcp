import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { PassThrough } from "node:stream";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createStdioBridge } from "../src/bridge.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, "../bin/cli.mjs");

const MOCK_TOOLS = [
  { name: "milk_storage_lookup", title: "Milk Storage Calculator (CDC)" },
  { name: "baby_feeding_amounts", title: "Baby Feeding Amounts Calculator (AAP)" },
  { name: "breast_milk_stash_runway", title: "Breast Milk Stash Runway Calculator" },
  { name: "pumping_schedule_builder", title: "Pumping Schedule Builder" },
  { name: "wake_windows_lookup", title: "Wake Windows Lookup" },
];

describe("milk-and-minutes-mcp stdio bridge", () => {
  let server;
  let baseUrl;
  let receivedHeaders = [];

  before(async () => {
    server = http.createServer(async (req, res) => {
      receivedHeaders.push({
        url: req.url,
        contentType: req.headers["content-type"],
        protocolVersion: req.headers["mcp-protocol-version"],
        accept: req.headers["accept"],
      });

      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      const raw = Buffer.concat(chunks).toString("utf8");
      const msg = JSON.parse(raw);

      if (req.url === "/http-502") {
        res.writeHead(502, { "Content-Type": "text/plain" });
        res.end("Gateway Unavailable");
        return;
      }

      if (req.url === "/rpc-error-500") {
        res.writeHead(500, {
          "Content-Type": "application/json",
          "MCP-Protocol-Version": "2025-11-25",
        });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: msg.id ?? null,
            error: { code: -32603, message: "Internal calculator error" },
          })
        );
        return;
      }

      if (msg.id === undefined || String(msg.method || "").startsWith("notifications/")) {
        res.writeHead(202, { "MCP-Protocol-Version": "2025-11-25" });
        res.end();
        return;
      }

      if (msg.method === "initialize") {
        const negotiated = msg.params?.protocolVersion || "2025-11-25";
        res.writeHead(200, {
          "Content-Type": "application/json",
          "MCP-Protocol-Version": negotiated,
        });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: msg.id,
            result: {
              protocolVersion: negotiated,
              capabilities: {
                tools: { listChanged: false },
                resources: { subscribe: false, listChanged: false },
                prompts: { listChanged: false },
              },
              serverInfo: {
                name: "com.milkandminutes/calculators",
                version: "1.1.0",
              },
            },
          })
        );
        return;
      }

      if (msg.method === "tools/list") {
        res.writeHead(200, {
          "Content-Type": "application/json",
          "MCP-Protocol-Version": "2025-11-25",
        });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: msg.id,
            result: { tools: MOCK_TOOLS },
          })
        );
        return;
      }

      if (msg.method === "tools/call") {
        res.writeHead(200, {
          "Content-Type": "application/json",
          "MCP-Protocol-Version": "2025-11-25",
        });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: msg.id,
            result: {
              content: [
                {
                  type: "text",
                  text: `Checked ${msg.params?.name} for ${msg.params?.arguments?.milkType}`,
                },
              ],
              structuredContent: {
                verdict: "within_guideline",
                tool: msg.params?.name,
              },
            },
          })
        );
        return;
      }

      res.writeHead(200, {
        "Content-Type": "application/json",
        "MCP-Protocol-Version": "2025-11-25",
      });
      res.end(
        JSON.stringify({
          jsonrpc: "2.0",
          id: msg.id,
          error: { code: -32601, message: `Method not found: ${msg.method}` },
        })
      );
    });

    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("handles initialize, 202 notifications, tools/list, and tools/call over streams", async () => {
    receivedHeaders = [];
    const stdin = new PassThrough();
    const stdout = new PassThrough();
    const stderr = new PassThrough();

    let out = "";
    stdout.on("data", (chunk) => {
      out += chunk.toString("utf8");
    });

    const bridge = createStdioBridge({
      endpointUrl: `${baseUrl}/api/mcp`,
      stdin,
      stdout,
      stderr,
    });
    const run = bridge.start();

    stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: { protocolVersion: "2025-11-25", capabilities: {} },
      })}\n`
    );
    stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        method: "notifications/initialized",
      })}\n`
    );
    stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
      })}\n`
    );
    stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: {
          name: "milk_storage_lookup",
          arguments: { milkType: "fresh", location: "fridge", hours: 24 },
        },
      })}\n`
    );
    stdin.end();

    await run;

    const frames = out
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));

    // Notification returned HTTP 202 and produced zero stdout output, so 3 frames total.
    assert.equal(frames.length, 3);
    assert.equal(frames[0].id, 1);
    assert.equal(frames[0].result.protocolVersion, "2025-11-25");
    assert.equal(frames[0].result.serverInfo.name, "com.milkandminutes/calculators");

    assert.equal(frames[1].id, 2);
    assert.equal(frames[1].result.tools.length, 5);

    assert.equal(frames[2].id, 3);
    assert.equal(frames[2].result.structuredContent.verdict, "within_guideline");

    assert.equal(receivedHeaders.length, 4);
    for (const req of receivedHeaders) {
      assert.equal(req.contentType, "application/json");
      assert.equal(req.protocolVersion, "2025-11-25");
    }
  });

  it("frames invalid stdin JSON, upstream JSON-RPC errors, HTTP 502s, and network errors cleanly", async () => {
    const stdin = new PassThrough();
    const stdout = new PassThrough();
    const stderr = new PassThrough();

    let out = "";
    stdout.on("data", (chunk) => {
      out += chunk.toString("utf8");
    });

    const bridge = createStdioBridge({
      endpointUrl: `${baseUrl}/http-502`,
      stdin,
      stdout,
      stderr,
    });
    const run = bridge.start();

    stdin.write("{not-valid-json\n");
    stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 10, method: "tools/list" })}\n`);
    stdin.end();

    await run;

    const frames = out
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));

    assert.equal(frames.length, 2);
    assert.equal(frames[0].id, null);
    assert.equal(frames[0].error.code, -32700);
    assert.equal(frames[1].id, 10);
    assert.equal(frames[1].error.code, -32000);
    assert.match(frames[1].error.message, /HTTP 502/);

    // Verify upstream JSON-RPC 500 error preserves server error code & message
    const stdin2 = new PassThrough();
    const stdout2 = new PassThrough();
    let out2 = "";
    stdout2.on("data", (chunk) => {
      out2 += chunk.toString("utf8");
    });

    const bridge2 = createStdioBridge({
      endpointUrl: `${baseUrl}/rpc-error-500`,
      stdin: stdin2,
      stdout: stdout2,
      stderr: new PassThrough(),
    });
    const run2 = bridge2.start();
    stdin2.write(`${JSON.stringify({ jsonrpc: "2.0", id: 11, method: "tools/call" })}\n`);
    stdin2.end();
    await run2;

    const errFrame = JSON.parse(out2.trim());
    assert.equal(errFrame.id, 11);
    assert.equal(errFrame.error.code, -32603);
    assert.equal(errFrame.error.message, "Internal calculator error");

    // Verify network outage frames as -32000 transport error
    const stdin3 = new PassThrough();
    const stdout3 = new PassThrough();
    let out3 = "";
    stdout3.on("data", (chunk) => {
      out3 += chunk.toString("utf8");
    });

    const bridge3 = createStdioBridge({
      endpointUrl: "http://127.0.0.1:1/unreachable",
      stdin: stdin3,
      stdout: stdout3,
      stderr: new PassThrough(),
      fetchImpl: async () => {
        throw new TypeError("fetch failed");
      },
    });
    const run3 = bridge3.start();
    stdin3.write(`${JSON.stringify({ jsonrpc: "2.0", id: 12, method: "ping" })}\n`);
    stdin3.end();
    await run3;

    const netFrame = JSON.parse(out3.trim());
    assert.equal(netFrame.id, 12);
    assert.equal(netFrame.error.code, -32000);
    assert.match(netFrame.error.message, /transport error/i);
  });

  it("runs end-to-end via bin/cli.mjs with MILK_AND_MINUTES_MCP_URL override", async () => {
    const child = spawn(process.execPath, [CLI_PATH], {
      env: {
        ...process.env,
        MILK_AND_MINUTES_MCP_URL: `${baseUrl}/api/mcp`,
      },
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      stdout += d.toString("utf8");
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString("utf8");
    });

    child.stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        id: "init-1",
        method: "initialize",
        params: { protocolVersion: "2025-11-25" },
      })}\n`
    );
    child.stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        method: "notifications/initialized",
      })}\n`
    );
    child.stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        id: "call-1",
        method: "tools/call",
        params: {
          name: "milk_storage_lookup",
          arguments: { milkType: "fresh", location: "room", hours: 2 },
        },
      })}\n`
    );
    child.stdin.end();

    const exitCode = await new Promise((resolve) => child.on("close", resolve));
    assert.equal(exitCode, 0);
    assert.equal(stderr, "");

    const frames = stdout
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
    assert.equal(frames.length, 2);
    assert.equal(frames[0].id, "init-1");
    assert.equal(frames[1].id, "call-1");
    assert.equal(frames[1].result.structuredContent.verdict, "within_guideline");
  });

  it("supports --version and --help CLI flags", async () => {
    const runFlag = (flag) =>
      new Promise((resolve) => {
        const child = spawn(process.execPath, [CLI_PATH, flag], {
          stdio: ["ignore", "pipe", "pipe"],
        });
        let out = "";
        child.stdout.on("data", (d) => {
          out += d.toString("utf8");
        });
        child.on("close", (code) => resolve({ code, out }));
      });

    const versionRes = await runFlag("--version");
    assert.equal(versionRes.code, 0);
    assert.match(versionRes.out, /^milk-and-minutes-mcp 1\.1\.0/);

    const helpRes = await runFlag("--help");
    assert.equal(helpRes.code, 0);
    assert.match(helpRes.out, /MILK_AND_MINUTES_MCP_URL/);
  });
});
