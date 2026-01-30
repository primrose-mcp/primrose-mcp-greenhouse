/**
 * Greenhouse MCP Server - Main Entry Point
 *
 * This file sets up the MCP server for the Greenhouse Harvest API.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Greenhouse-API-Key: Greenhouse Harvest API key
 *
 * Optional Headers:
 * - X-Greenhouse-On-Behalf-Of: User ID for audit trail
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createGreenhouseClient } from './client.js';
import { registerApplicationTools } from './tools/applications.js';
import { registerCandidateTools } from './tools/candidates.js';
import { registerInterviewTools } from './tools/interviews.js';
import { registerJobTools } from './tools/jobs.js';
import { registerOfferTools } from './tools/offers.js';
import { registerOrganizationTools } from './tools/organization.js';
import { registerReferenceTools } from './tools/reference.js';
import { registerUserTools } from './tools/users.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'greenhouse-mcp-server';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

export class GreenhouseMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Greenhouse-API-Key header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server
// =============================================================================

function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  const client = createGreenhouseClient(credentials);

  // Register all Greenhouse tools
  registerJobTools(server, client);
  registerCandidateTools(server, client);
  registerApplicationTools(server, client);
  registerInterviewTools(server, client);
  registerOfferTools(server, client);
  registerUserTools(server, client);
  registerOrganizationTools(server, client);
  registerReferenceTools(server, client);

  // Test connection tool
  server.tool('greenhouse_test_connection', 'Test the connection to the Greenhouse API', {}, async () => {
    try {
      const result = await client.testConnection();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // MCP endpoint
    if (url.pathname === '/mcp' && request.method === 'POST') {
      const credentials = parseTenantCredentials(request);

      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Greenhouse-API-Key'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      const server = createStatelessServer(credentials);
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Greenhouse Harvest API MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass Greenhouse credentials via request headers',
          required_headers: {
            'X-Greenhouse-API-Key': 'Your Greenhouse Harvest API key',
          },
          optional_headers: {
            'X-Greenhouse-On-Behalf-Of': 'User ID for audit trail',
          },
        },
        tools: {
          jobs: ['list', 'get', 'create', 'update', 'stages', 'hiring_team', 'openings', 'posts', 'approvals'],
          candidates: ['list', 'get', 'create', 'update', 'delete', 'notes', 'emails', 'attachments', 'education', 'employment', 'tags', 'activity_feed', 'anonymize', 'merge'],
          applications: ['list', 'get', 'create', 'update', 'delete', 'advance', 'move', 'transfer', 'reject', 'unreject', 'hire', 'convert_prospect', 'eeoc', 'demographics'],
          interviews: ['list', 'get', 'create', 'update', 'delete', 'scorecards'],
          offers: ['list', 'get', 'current', 'update'],
          users: ['list', 'get', 'create', 'update', 'disable', 'enable', 'pending_approvals', 'roles'],
          organization: ['departments', 'offices', 'custom_fields', 'email_templates'],
          reference: ['sources', 'rejection_reasons', 'close_reasons', 'prospect_pools', 'degrees', 'disciplines', 'schools', 'tracking_links'],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
