export const DEFAULT_MCP_URL = "https://milkandminutes.com/api/mcp";
export const DEFAULT_PROTOCOL_VERSION = "2025-11-25";
export const DEFAULT_TIMEOUT_MS = 15_000;
export const PACKAGE_VERSION = "1.1.0";

function hasRequestId(message) {
  return (
    message !== null &&
    typeof message === "object" &&
    !Array.isArray(message) &&
    Object.hasOwn(message, "id") &&
    message.id !== undefined
  );
}

function isNotificationMessage(message) {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return false;
  }
  if (!hasRequestId(message)) {
    return true;
  }
  return false;
}

function makeJsonRpcError(id, code, message, data) {
  const error = { code, message };
  if (data !== undefined) {
    error.data = data;
  }
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error,
  };
}

function parseSseJsonRpcFrames(text) {
  const frames = [];
  let dataLines = [];

  const flush = () => {
    if (dataLines.length === 0) return;
    const raw = dataLines.join("\n").trim();
    dataLines = [];
    if (!raw || raw === "[DONE]") return;
    frames.push(JSON.parse(raw));
  };

  for (const rawLine of text.split(/\r?\n/)) {
    if (rawLine === "") {
      flush();
      continue;
    }
    if (rawLine.startsWith("data:")) {
      dataLines.push(rawLine.slice(5).trimStart());
    }
  }
  flush();
  return frames;
}

export async function forwardJsonRpcMessage(message, options = {}) {
  const endpointUrl = options.endpointUrl || DEFAULT_MCP_URL;
  const protocolVersion = options.protocolVersion || DEFAULT_PROTOCOL_VERSION;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  const isNotification = isNotificationMessage(message);
  const requestId = hasRequestId(message) ? message.id : null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetchImpl(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "MCP-Protocol-Version": protocolVersion,
        "User-Agent": `milk-and-minutes-mcp/${PACKAGE_VERSION}`,
      },
      body: JSON.stringify(message),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    const reason =
      err && err.name === "AbortError"
        ? `Upstream MCP request timed out after ${timeoutMs}ms`
        : `Upstream MCP transport error: ${err instanceof Error ? err.message : String(err)}`;
    if (isNotification) {
      return { frames: [], negotiatedProtocolVersion: null, stderrMessage: reason };
    }
    return {
      frames: [makeJsonRpcError(requestId, -32000, reason)],
      negotiatedProtocolVersion: null,
      stderrMessage: reason,
    };
  } finally {
    clearTimeout(timer);
  }

  const headerVersion = response.headers.get("mcp-protocol-version");

  if (response.status === 202 || response.status === 204) {
    return { frames: [], negotiatedProtocolVersion: headerVersion, stderrMessage: null };
  }

  const bodyText = await response.text();
  if (!bodyText.trim()) {
    if (response.ok || isNotification) {
      return { frames: [], negotiatedProtocolVersion: headerVersion, stderrMessage: null };
    }
    return {
      frames: [
        makeJsonRpcError(
          requestId,
          -32000,
          `Upstream MCP server returned HTTP ${response.status} with an empty body.`
        ),
      ],
      negotiatedProtocolVersion: headerVersion,
      stderrMessage: `Upstream HTTP ${response.status} with empty body`,
    };
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();

  if (contentType.includes("text/event-stream")) {
    try {
      const frames = parseSseJsonRpcFrames(bodyText);
      const negotiated =
        headerVersion ||
        frames.find((frame) => frame?.result?.protocolVersion)?.result?.protocolVersion ||
        null;
      return { frames, negotiatedProtocolVersion: negotiated, stderrMessage: null };
    } catch (err) {
      const reason = `Malformed SSE payload from upstream MCP server: ${err instanceof Error ? err.message : String(err)}`;
      if (isNotification) {
        return { frames: [], negotiatedProtocolVersion: headerVersion, stderrMessage: reason };
      }
      return {
        frames: [makeJsonRpcError(requestId, -32603, reason)],
        negotiatedProtocolVersion: headerVersion,
        stderrMessage: reason,
      };
    }
  }

  try {
    const parsed = JSON.parse(bodyText);
    const isJsonRpcEnvelope =
      parsed !== null &&
      typeof parsed === "object" &&
      !Array.isArray(parsed) &&
      parsed.jsonrpc === "2.0" &&
      (Object.hasOwn(parsed, "result") || Object.hasOwn(parsed, "error"));

    if (isJsonRpcEnvelope) {
      const negotiated =
        headerVersion ||
        (typeof parsed.result?.protocolVersion === "string"
          ? parsed.result.protocolVersion
          : null);
      if (isNotification && !Object.hasOwn(parsed, "error")) {
        return { frames: [], negotiatedProtocolVersion: negotiated, stderrMessage: null };
      }
      if (!Object.hasOwn(parsed, "id") && hasRequestId(message)) {
        parsed.id = requestId;
      }
      return { frames: [parsed], negotiatedProtocolVersion: negotiated, stderrMessage: null };
    }

    if (Array.isArray(parsed)) {
      return { frames: [parsed], negotiatedProtocolVersion: headerVersion, stderrMessage: null };
    }

    if (!response.ok) {
      const reason = `Upstream MCP server returned HTTP ${response.status}.`;
      return {
        frames: isNotification ? [] : [makeJsonRpcError(requestId, -32000, reason, { status: response.status })],
        negotiatedProtocolVersion: headerVersion,
        stderrMessage: reason,
      };
    }

    return {
      frames: isNotification
        ? []
        : [makeJsonRpcError(requestId, -32603, "Unexpected non-JSON-RPC response from upstream MCP server.")],
      negotiatedProtocolVersion: headerVersion,
      stderrMessage: "Unexpected non-JSON-RPC JSON payload from upstream",
    };
  } catch {
    const snippet = bodyText.trim().slice(0, 200);
    const reason = `Upstream MCP server returned non-JSON HTTP ${response.status}: ${snippet}`;
    if (isNotification) {
      return { frames: [], negotiatedProtocolVersion: headerVersion, stderrMessage: reason };
    }
    return {
      frames: [makeJsonRpcError(requestId, -32000, `Upstream MCP server returned HTTP ${response.status}.`)],
      negotiatedProtocolVersion: headerVersion,
      stderrMessage: reason,
    };
  }
}

export function createStdioBridge(options = {}) {
  const endpointUrl = options.endpointUrl || DEFAULT_MCP_URL;
  let activeProtocolVersion = options.protocolVersion || DEFAULT_PROTOCOL_VERSION;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const stdin = options.stdin || process.stdin;
  const stdout = options.stdout || process.stdout;
  const stderr = options.stderr || process.stderr;
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  let buffer = "";
  let closed = false;
  let queue = Promise.resolve();

  const writeFrame = (frame) => {
    if (closed) return;
    stdout.write(`${JSON.stringify(frame)}\n`);
  };

  const logError = (message) => {
    if (message) {
      stderr.write(`[milk-and-minutes-mcp] ${message}\n`);
    }
  };

  const processLine = async (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;

    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch {
      writeFrame(makeJsonRpcError(null, -32700, "Parse error: invalid JSON on stdin."));
      return;
    }

    const requestProtocolVersion =
      parsed?.method === "initialize" && typeof parsed?.params?.protocolVersion === "string"
        ? parsed.params.protocolVersion
        : activeProtocolVersion;

    const outcome = await forwardJsonRpcMessage(parsed, {
      endpointUrl,
      protocolVersion: requestProtocolVersion,
      timeoutMs,
      fetchImpl,
    });

    if (outcome.negotiatedProtocolVersion) {
      activeProtocolVersion = outcome.negotiatedProtocolVersion;
    }
    if (outcome.stderrMessage) {
      logError(outcome.stderrMessage);
    }
    for (const frame of outcome.frames) {
      writeFrame(frame);
    }
  };

  const enqueueLine = (line) => {
    queue = queue.then(() => processLine(line)).catch((err) => {
      logError(`Unhandled bridge error: ${err instanceof Error ? err.message : String(err)}`);
    });
  };

  let resolveDone;
  const done = new Promise((resolve) => {
    resolveDone = resolve;
  });

  const onData = (chunk) => {
    buffer += typeof chunk === "string" ? chunk : chunk.toString("utf8");
    let newlineIndex = buffer.indexOf("\n");
    while (newlineIndex !== -1) {
      const line = buffer.slice(0, newlineIndex);
      buffer = buffer.slice(newlineIndex + 1);
      enqueueLine(line);
      newlineIndex = buffer.indexOf("\n");
    }
  };

  const onEnd = () => {
    if (buffer.trim()) {
      enqueueLine(buffer);
      buffer = "";
    }
    queue.finally(() => {
      closed = true;
      resolveDone();
    });
  };

  const onError = (err) => {
    logError(`stdin stream error: ${err instanceof Error ? err.message : String(err)}`);
    queue.finally(() => {
      closed = true;
      resolveDone();
    });
  };

  const start = () => {
    stdin.setEncoding?.("utf8");
    stdin.on("data", onData);
    stdin.on("end", onEnd);
    stdin.on("error", onError);
    stdin.resume?.();
    return done;
  };

  const close = async () => {
    stdin.off?.("data", onData);
    stdin.off?.("end", onEnd);
    stdin.off?.("error", onError);
    await queue;
    closed = true;
    resolveDone();
  };

  return {
    start,
    close,
    done,
    getProtocolVersion: () => activeProtocolVersion,
  };
}
