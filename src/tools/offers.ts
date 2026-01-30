/**
 * Greenhouse Offer Tools
 *
 * MCP tools for managing offers.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerOfferTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Offers
  // ==========================================================================

  server.tool(
    'greenhouse_list_offers',
    'List all offers with optional filters',
    {
      applicationId: z.number().optional().describe('Filter by application ID'),
      status: z.enum(['unresolved', 'accepted', 'rejected', 'deprecated']).optional().describe('Filter by status'),
      createdAfter: z.string().optional().describe('Filter by created date (ISO 8601)'),
      createdBefore: z.string().optional().describe('Filter by created date (ISO 8601)'),
      resolvedAfter: z.string().optional().describe('Filter by resolved date (ISO 8601)'),
      sentAfter: z.string().optional().describe('Filter by sent date (ISO 8601)'),
      perPage: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ applicationId, status, createdAfter, createdBefore, resolvedAfter, sentAfter, perPage, page }) => {
      try {
        const result = await client.listOffers({
          applicationId,
          status,
          createdAfter,
          createdBefore,
          resolvedAfter,
          sentAfter,
          perPage,
          page,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_offer',
    'Get a specific offer by ID',
    {
      offerId: z.number().describe('The offer ID'),
    },
    async ({ offerId }) => {
      try {
        const result = await client.getOffer(offerId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_application_offers',
    'List all offers for an application',
    {
      applicationId: z.number().describe('The application ID'),
    },
    async ({ applicationId }) => {
      try {
        const result = await client.listApplicationOffers(applicationId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_current_offer',
    'Get the current offer for an application',
    {
      applicationId: z.number().describe('The application ID'),
    },
    async ({ applicationId }) => {
      try {
        const result = await client.getCurrentOffer(applicationId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_current_offer',
    'Update the current offer for an application',
    {
      applicationId: z.number().describe('The application ID'),
      startsAt: z.string().optional().describe('Start date (YYYY-MM-DD)'),
    },
    async ({ applicationId, startsAt }) => {
      try {
        const result = await client.updateCurrentOffer(applicationId, { startsAt });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
