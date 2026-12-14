import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema
} from '@modelcontextprotocol/sdk/types.js';

import {
  SUPPORT_TOOLS,
  SEARCH_SUPPORT,
  searchSupport
} from './catalog.mjs';

import { prepareMcp } from './cors.mjs';

const PORT = Number(process.env.PORT || 7107);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '';

function supportServer() {
  const server = new Server(
    { name: 'nexacare-support', version: '1.0.0' },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: SUPPORT_TOOLS
  }));

  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name !== SEARCH_SUPPORT) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Unknown tool ${params.name}`
          }
        ]
      };
    }

    const found = searchSupport(params.arguments ?? {});

    if ('error' in found) {
      return {
        isError: true,
        content: [{ type: 'text', text: found.error }]
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(found.articles)
        }
      ]
    };
  });

  return server;
}

async function handleMcp(request, response) {
  if (prepareMcp(request, response, ALLOWED_ORIGIN)) return;

  const server = supportServer();

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });

  response.on('close', () => {
    void transport.close();
    void server.close();
  });

  await server.connect(transport);
  await transport.handleRequest(request, response);
}

async function handlePage(response) {
  const page = await readFile(
    new URL('./index.html', import.meta.url)
  );

  response.writeHead(200, {
    'content-type': 'text/html; charset=utf-8'
  }).end(page);
}

createServer((request, response) => {
  const { pathname } = new URL(
    request.url ?? '/',
    'http://localhost'
  );

  const handled = pathname === '/api/mcp'
    ? handleMcp(request, response)
    : handlePage(response);

  handled.catch((error) => {
    console.error(error);
    response.writeHead(500).end();
  });
}).listen(PORT, () => {
  console.log(
    `NexaCare Support Assistant on http://localhost:${PORT}`
  );
});