/**
 * Greenhouse Interview Tools
 *
 * MCP tools for managing scheduled interviews and scorecards.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerInterviewTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Scheduled Interviews
  // ==========================================================================

  server.tool(
    'greenhouse_list_scheduled_interviews',
    'List scheduled interviews with optional filters',
    {
      applicationId: z.number().optional().describe('Filter by application ID'),
      interviewId: z.number().optional().describe('Filter by interview type ID'),
      startsAfter: z.string().optional().describe('Filter by start time (ISO 8601)'),
      startsBefore: z.string().optional().describe('Filter by start time (ISO 8601)'),
      updatedAfter: z.string().optional().describe('Filter by updated date (ISO 8601)'),
      updatedBefore: z.string().optional().describe('Filter by updated date (ISO 8601)'),
      perPage: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ applicationId, interviewId, startsAfter, startsBefore, updatedAfter, updatedBefore, perPage, page }) => {
      try {
        const result = await client.listScheduledInterviews({
          applicationId,
          interviewId,
          startsAfter,
          startsBefore,
          updatedAfter,
          updatedBefore,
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
    'greenhouse_get_scheduled_interview',
    'Get a specific scheduled interview',
    {
      interviewId: z.number().describe('The scheduled interview ID'),
    },
    async ({ interviewId }) => {
      try {
        const result = await client.getScheduledInterview(interviewId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_scheduled_interview',
    'Schedule a new interview',
    {
      applicationId: z.number().describe('The application ID'),
      interviewId: z.number().describe('The interview type ID'),
      interviewerIds: z.array(z.number()).describe('User IDs of interviewers'),
      start: z.string().describe('Start time (ISO 8601)'),
      end: z.string().describe('End time (ISO 8601)'),
      organizerId: z.number().optional().describe('Organizer user ID'),
      location: z.string().optional().describe('Interview location'),
      externalEventId: z.string().optional().describe('External calendar event ID'),
      sendNotifications: z.boolean().optional().describe('Send calendar notifications'),
    },
    async ({ applicationId, interviewId, interviewerIds, start, end, organizerId, location, externalEventId, sendNotifications }) => {
      try {
        const result = await client.createScheduledInterview({
          applicationId,
          interviewId,
          interviewerIds,
          start,
          end,
          organizerId,
          location,
          externalEventId,
          sendNotifications,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_scheduled_interview',
    'Update a scheduled interview',
    {
      interviewId: z.number().describe('The scheduled interview ID'),
      start: z.string().optional().describe('Start time (ISO 8601)'),
      end: z.string().optional().describe('End time (ISO 8601)'),
      location: z.string().optional().describe('Interview location'),
      interviewerIds: z.array(z.number()).optional().describe('User IDs of interviewers'),
      externalEventId: z.string().optional().describe('External calendar event ID'),
      sendNotifications: z.boolean().optional().describe('Send calendar notifications'),
    },
    async ({ interviewId, start, end, location, interviewerIds, externalEventId, sendNotifications }) => {
      try {
        const result = await client.updateScheduledInterview(interviewId, {
          start,
          end,
          location,
          interviewerIds,
          externalEventId,
          sendNotifications,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_scheduled_interview',
    'Delete a scheduled interview',
    {
      interviewId: z.number().describe('The scheduled interview ID'),
    },
    async ({ interviewId }) => {
      try {
        await client.deleteScheduledInterview(interviewId);
        return formatResult({ success: true, message: 'Interview deleted' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Scorecards
  // ==========================================================================

  server.tool(
    'greenhouse_list_scorecards',
    'List scorecards with optional filters',
    {
      applicationId: z.number().optional().describe('Filter by application ID'),
      interviewId: z.number().optional().describe('Filter by interview type ID'),
      interviewerId: z.number().optional().describe('Filter by interviewer user ID'),
      createdAfter: z.string().optional().describe('Filter by created date (ISO 8601)'),
      updatedAfter: z.string().optional().describe('Filter by updated date (ISO 8601)'),
      perPage: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ applicationId, interviewId, interviewerId, createdAfter, updatedAfter, perPage, page }) => {
      try {
        const result = await client.listScorecards({
          applicationId,
          interviewId,
          interviewerId,
          createdAfter,
          updatedAfter,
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
    'greenhouse_get_scorecard',
    'Get a specific scorecard',
    {
      scorecardId: z.number().describe('The scorecard ID'),
    },
    async ({ scorecardId }) => {
      try {
        const result = await client.getScorecard(scorecardId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_application_scorecards',
    'List all scorecards for an application',
    {
      applicationId: z.number().describe('The application ID'),
    },
    async ({ applicationId }) => {
      try {
        const result = await client.listApplicationScorecards(applicationId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
