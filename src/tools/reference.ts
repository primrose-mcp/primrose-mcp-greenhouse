/**
 * Greenhouse Reference Data Tools
 *
 * MCP tools for accessing reference data: sources, rejection reasons,
 * close reasons, degrees, disciplines, schools, prospect pools, and tracking links.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerReferenceTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Sources
  // ==========================================================================

  server.tool(
    'greenhouse_list_sources',
    'List all candidate sources',
    {},
    async () => {
      try {
        const result = await client.listSources();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Rejection Reasons
  // ==========================================================================

  server.tool(
    'greenhouse_list_rejection_reasons',
    'List all rejection reasons',
    {},
    async () => {
      try {
        const result = await client.listRejectionReasons();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Close Reasons
  // ==========================================================================

  server.tool(
    'greenhouse_list_close_reasons',
    'List all job opening close reasons',
    {},
    async () => {
      try {
        const result = await client.listCloseReasons();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Prospect Pools
  // ==========================================================================

  server.tool(
    'greenhouse_list_prospect_pools',
    'List all prospect pools',
    {},
    async () => {
      try {
        const result = await client.listProspectPools();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_prospect_pool',
    'Get a specific prospect pool by ID',
    {
      poolId: z.number().describe('The prospect pool ID'),
    },
    async ({ poolId }) => {
      try {
        const result = await client.getProspectPool(poolId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Education Reference Data
  // ==========================================================================

  server.tool(
    'greenhouse_list_degrees',
    'List all degree types',
    {},
    async () => {
      try {
        const result = await client.listDegrees();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_disciplines',
    'List all academic disciplines',
    {},
    async () => {
      try {
        const result = await client.listDisciplines();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_schools',
    'List all schools',
    {},
    async () => {
      try {
        const result = await client.listSchools();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Tracking Links
  // ==========================================================================

  server.tool(
    'greenhouse_get_tracking_link',
    'Get tracking link data by token',
    {
      token: z.string().describe('The tracking link token'),
    },
    async ({ token }) => {
      try {
        const result = await client.getTrackingLink(token);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
