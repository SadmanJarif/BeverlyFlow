import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { BRAND, getPlanById } from "../../shared/config";
import { getDb } from "../db";
import { userPlans, v1Removals } from "../db/schema";
import type { WorkerEnv } from "../env";
import { authenticateBearerApiKey } from "../lib/api-keys";
import { getCreditBalance } from "../lib/credits";
import { createSignedFileUrl } from "../lib/signing";
import { createV1UploadSlot, executeV1Removal, serializeRemoval } from "./v1";

export const mcpRoutes = new Hono<{ Bindings: WorkerEnv }>();

const MCP_TOOLS = [
  {
    name: "get_account",
    description: "Return account email, active plan, and remaining credits. Costs 0 credits.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "create_upload",
    description:
      "Reserve a one-time upload URL for a local file and return the ready-to-run curl PUT command. Costs 0 credits.",
    inputSchema: {
      type: "object",
      required: ["contentType", "size"],
      properties: {
        contentType: { type: "string", description: "MIME type such as image/png, image/jpeg, image/webp" },
        size: { type: "integer", description: "Exact file size in bytes" },
        name: { type: "string", description: "Optional original filename" },
      },
    },
  },
  {
    name: "remove_watermark",
    description:
      "Start watermark & C2PA removal for an uploaded file and charge credits (5 credits/image). Host should confirm before running.",
    inputSchema: {
      type: "object",
      required: ["id", "upload"],
      properties: {
        id: { type: "string", description: "Upload UUID returned by create_upload" },
        upload: { type: "string", description: "Upload receipt returned by create_upload" },
      },
    },
  },
  {
    name: "get_removal",
    description:
      "Check removal status and return a 1-hour signed download URL when succeeded. Costs 0 credits.",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: { type: "string", description: "Removal UUID" },
      },
    },
  },
  {
    name: "list_removals",
    description: "List recent removals on this account, newest first. Costs 0 credits.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 30, default: 10 },
      },
    },
  },
];

function mcpCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version",
    "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Protocol-Version",
    "Mcp-Protocol-Version": "2025-03-26",
  };
}

mcpRoutes.options("*", (c) => new Response(null, { status: 204, headers: mcpCorsHeaders() }));

/**
 * Remote Streamable-HTTP MCP server at `/api/mcp`.
 * Unauthenticated requests return HTTP 401 with JSON-RPC error code -32001.
 */
mcpRoutes.all("*", async (c) => {
  const db = getDb(c.env.DB);
  const apiUser = await authenticateBearerApiKey(db, c.req.header("authorization"));

  if (!apiUser) {
    return c.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32001,
          message: `Unauthorized. Create an API key at ${BRAND.url}/dashboard#api-keys and send 'Authorization: Bearer bf_<key>'.`,
        },
      },
      401,
      {
        ...mcpCorsHeaders(),
        "WWW-Authenticate": `Bearer realm="BeverlyFlow MCP", resource_metadata="${BRAND.url}/.well-known/oauth-protected-resource/api/mcp"`,
      }
    );
  }

  if (c.req.method !== "POST") {
    return c.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Use HTTP POST with a JSON-RPC 2.0 payload." },
      },
      405,
      { ...mcpCorsHeaders(), Allow: "POST, OPTIONS" }
    );
  }

  const rpc = (await c.req.json().catch(() => null)) as {
    jsonrpc?: string;
    id?: string | number | null;
    method?: string;
    params?: Record<string, unknown>;
  } | null;

  if (!rpc || !rpc.method) {
    return c.json(
      { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request" } },
      400,
      mcpCorsHeaders()
    );
  }

  const id = rpc.id ?? null;

  if (rpc.method === "initialize") {
    return c.json(
      {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2025-03-26",
          capabilities: { tools: {} },
          serverInfo: { name: "beverlyflow-mcp", version: "1.0.0" },
        },
      },
      200,
      mcpCorsHeaders()
    );
  }

  if (rpc.method === "notifications/initialized" || rpc.method === "ping") {
    return c.json({ jsonrpc: "2.0", id, result: {} }, 200, mcpCorsHeaders());
  }

  if (rpc.method === "tools/list") {
    return c.json({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } }, 200, mcpCorsHeaders());
  }

  if (rpc.method === "tools/call") {
    const toolName = String(rpc.params?.name || "");
    const args = (rpc.params?.arguments ?? {}) as Record<string, unknown>;
    const baseUrl = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");

    if (toolName === "get_account") {
      const [balance, planRow] = await Promise.all([
        getCreditBalance(db, apiUser.userId),
        db.select().from(userPlans).where(eq(userPlans.userId, apiUser.userId)).get(),
      ]);
      const plan = planRow ? getPlanById(planRow.planId)?.name ?? planRow.planId : "Free";
      return c.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({ email: apiUser.email, plan, credits: balance }, null, 2),
              },
            ],
          },
        },
        200,
        mcpCorsHeaders()
      );
    }

    if (toolName === "create_upload") {
      const res = await createV1UploadSlot(c.env, apiUser.userId, {
        contentType: String(args.contentType || ""),
        size: Number(args.size || 0),
        name: typeof args.name === "string" ? args.name : undefined,
      });
      if (!res.body.success) {
        return c.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: JSON.stringify(res.body) }],
            },
          },
          200,
          mcpCorsHeaders()
        );
      }
      const d = res.body.data;
      const curlCommand = `curl -sf -X PUT -H 'Content-Type: ${d.headers["Content-Type"]}' --data-binary @<local_file> '${d.uploadUrl}'`;
      return c.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              { type: "text", text: JSON.stringify({ ...d, curlCommand }, null, 2) },
            ],
          },
        },
        200,
        mcpCorsHeaders()
      );
    }

    if (toolName === "remove_watermark") {
      const res = await executeV1Removal(c.env, apiUser.userId, {
        idempotencyKey: String(args.id || ""),
        receipt: String(args.upload || ""),
        channel: "mcp",
      });
      return c.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !res.body.success,
            content: [{ type: "text", text: JSON.stringify(res.body, null, 2) }],
          },
        },
        200,
        mcpCorsHeaders()
      );
    }

    if (toolName === "get_removal") {
      const removalId = String(args.id || "");
      const row = await db
        .select()
        .from(v1Removals)
        .where(and(eq(v1Removals.id, removalId), eq(v1Removals.userId, apiUser.userId)))
        .get();
      if (!row) {
        return c.json(
          {
            jsonrpc: "2.0",
            id,
            result: { isError: true, content: [{ type: "text", text: "Removal not found." }] },
          },
          200,
          mcpCorsHeaders()
        );
      }
      const secret = c.env.FILE_SIGNING_SECRET || c.env.BETTER_AUTH_SECRET || "dev-signing-secret";
      const downloadUrl =
        row.status === "succeeded" && row.outputKey
          ? `${baseUrl}${await createSignedFileUrl(row.outputKey, secret, 3600)}`
          : null;
      return c.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  { ...serializeRemoval(row, baseUrl), downloadUrl },
                  null,
                  2
                ),
              },
            ],
          },
        },
        200,
        mcpCorsHeaders()
      );
    }

    if (toolName === "list_removals") {
      const limit = Math.max(1, Math.min(30, Number(args.limit || 10)));
      const rows = await db
        .select()
        .from(v1Removals)
        .where(eq(v1Removals.userId, apiUser.userId))
        .orderBy(desc(v1Removals.createdAt))
        .limit(limit);
      return c.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  { operations: rows.map((r) => serializeRemoval(r, baseUrl)) },
                  null,
                  2
                ),
              },
            ],
          },
        },
        200,
        mcpCorsHeaders()
      );
    }

    return c.json(
      { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } },
      400,
      mcpCorsHeaders()
    );
  }

  return c.json(
    { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${rpc.method}` } },
    400,
    mcpCorsHeaders()
  );
});
