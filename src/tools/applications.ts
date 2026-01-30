/**
 * Greenhouse Application Tools
 *
 * MCP tools for managing applications, including lifecycle operations
 * like advancing, rejecting, hiring, and transferring.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerApplicationTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Applications - List & Get
  // ==========================================================================

  server.tool(
    'greenhouse_list_applications',
    'List all applications in Greenhouse with optional filters',
    {
      jobId: z.number().optional().describe('Filter by job ID'),
      candidateId: z.number().optional().describe('Filter by candidate ID'),
      status: z.enum(['active', 'rejected', 'hired']).optional().describe('Filter by status'),
      lastActivityAfter: z.string().optional().describe('Filter by last activity date (ISO 8601)'),
      createdAfter: z.string().optional().describe('Filter by created date (ISO 8601)'),
      createdBefore: z.string().optional().describe('Filter by created date (ISO 8601)'),
      perPage: z.number().optional().describe('Number of results per page (max 500)'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ jobId, candidateId, status, lastActivityAfter, createdAfter, createdBefore, perPage, page }) => {
      try {
        const result = await client.listApplications({
          jobId,
          candidateId,
          status,
          lastActivityAfter,
          createdAfter,
          createdBefore,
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
    'greenhouse_get_application',
    'Get a specific application by ID',
    {
      applicationId: z.number().describe('The application ID'),
    },
    async ({ applicationId }) => {
      try {
        const result = await client.getApplication(applicationId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Applications - Create & Update
  // ==========================================================================

  server.tool(
    'greenhouse_create_application',
    'Create a new application for an existing candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      jobId: z.number().describe('The job ID to apply for'),
      sourceId: z.number().optional().describe('Source ID'),
      initialStageId: z.number().optional().describe('Initial stage ID'),
      prospectPoolId: z.number().optional().describe('Prospect pool ID (for prospects)'),
      prospectStageId: z.number().optional().describe('Prospect stage ID'),
      prospectOwnerId: z.number().optional().describe('Prospect owner user ID'),
    },
    async ({ candidateId, jobId, sourceId, initialStageId, prospectPoolId, prospectStageId, prospectOwnerId }) => {
      try {
        const result = await client.createApplication(candidateId, {
          jobId,
          sourceId,
          initialStageId,
          prospectPoolId,
          prospectStageId,
          prospectOwnerId,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_application',
    'Update an existing application',
    {
      applicationId: z.number().describe('The application ID'),
      sourceId: z.number().optional().describe('Source ID'),
    },
    async ({ applicationId, sourceId }) => {
      try {
        const result = await client.updateApplication(applicationId, { sourceId });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_application',
    'Delete an application',
    {
      applicationId: z.number().describe('The application ID'),
    },
    async ({ applicationId }) => {
      try {
        await client.deleteApplication(applicationId);
        return formatResult({ success: true, message: 'Application deleted' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_add_application_attachment',
    'Add an attachment to an application',
    {
      applicationId: z.number().describe('The application ID'),
      filename: z.string().describe('Filename'),
      type: z
        .enum(['resume', 'cover_letter', 'admin_only', 'take_home_test', 'offer_packet', 'other'])
        .describe('Attachment type'),
      url: z.string().optional().describe('URL to the file'),
      content: z.string().optional().describe('Base64-encoded file content'),
      contentType: z.string().optional().describe('MIME type of the content'),
    },
    async ({ applicationId, filename, type, url, content, contentType }) => {
      try {
        await client.addApplicationAttachment(applicationId, { filename, type, url, content, contentType });
        return formatResult({ success: true, message: 'Attachment added' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Applications - Lifecycle Operations
  // ==========================================================================

  server.tool(
    'greenhouse_advance_application',
    'Advance an application to the next stage',
    {
      applicationId: z.number().describe('The application ID'),
      fromStageId: z.number().optional().describe('Current stage ID (for verification)'),
    },
    async ({ applicationId, fromStageId }) => {
      try {
        await client.advanceApplication(applicationId, fromStageId);
        return formatResult({ success: true, message: 'Application advanced' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_move_application',
    'Move an application to a specific stage within the same job',
    {
      applicationId: z.number().describe('The application ID'),
      fromStageId: z.number().describe('Current stage ID'),
      toStageId: z.number().describe('Target stage ID'),
    },
    async ({ applicationId, fromStageId, toStageId }) => {
      try {
        await client.moveApplication(applicationId, fromStageId, toStageId);
        return formatResult({ success: true, message: 'Application moved' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_transfer_application',
    'Transfer an application to a different job',
    {
      applicationId: z.number().describe('The application ID'),
      newJobId: z.number().describe('Target job ID'),
      newStageId: z.number().optional().describe('Target stage ID in new job'),
    },
    async ({ applicationId, newJobId, newStageId }) => {
      try {
        await client.transferApplication(applicationId, newJobId, newStageId);
        return formatResult({ success: true, message: 'Application transferred' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_reject_application',
    'Reject an application',
    {
      applicationId: z.number().describe('The application ID'),
      rejectionReasonId: z.number().optional().describe('Rejection reason ID'),
      rejectionEmailTemplateId: z.number().optional().describe('Email template ID for notification'),
      notes: z.string().optional().describe('Internal notes'),
      sendEmail: z.boolean().optional().describe('Whether to send rejection email'),
    },
    async ({ applicationId, rejectionReasonId, rejectionEmailTemplateId, notes, sendEmail }) => {
      try {
        await client.rejectApplication(applicationId, {
          rejectionReasonId,
          rejectionEmailTemplateId,
          notes,
          sendEmail,
        });
        return formatResult({ success: true, message: 'Application rejected' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_unreject_application',
    'Unreject a previously rejected application',
    {
      applicationId: z.number().describe('The application ID'),
    },
    async ({ applicationId }) => {
      try {
        await client.unrejectApplication(applicationId);
        return formatResult({ success: true, message: 'Application unrejected' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_hire_application',
    'Mark an application as hired',
    {
      applicationId: z.number().describe('The application ID'),
      startDate: z.string().optional().describe('Start date (YYYY-MM-DD)'),
      openingId: z.number().optional().describe('Opening ID to fill'),
      closeReasonId: z.number().optional().describe('Close reason ID'),
    },
    async ({ applicationId, startDate, openingId, closeReasonId }) => {
      try {
        await client.hireApplication(applicationId, { startDate, openingId, closeReasonId });
        return formatResult({ success: true, message: 'Application marked as hired' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_convert_prospect',
    'Convert a prospect to a candidate application',
    {
      applicationId: z.number().describe('The prospect application ID'),
      jobId: z.number().describe('The job ID to convert to'),
    },
    async ({ applicationId, jobId }) => {
      try {
        await client.convertProspect(applicationId, jobId);
        return formatResult({ success: true, message: 'Prospect converted to candidate' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // EEOC Data
  // ==========================================================================

  server.tool(
    'greenhouse_list_eeoc_data',
    'List EEOC data for applications',
    {
      submittedAfter: z.string().optional().describe('Filter by submission date (ISO 8601)'),
      submittedBefore: z.string().optional().describe('Filter by submission date (ISO 8601)'),
      perPage: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ submittedAfter, submittedBefore, perPage, page }) => {
      try {
        const result = await client.listEEOCData({ submittedAfter, submittedBefore, perPage, page });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_application_eeoc',
    'Get EEOC data for a specific application',
    {
      applicationId: z.number().describe('The application ID'),
    },
    async ({ applicationId }) => {
      try {
        const result = await client.getApplicationEEOC(applicationId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Demographic Data
  // ==========================================================================

  server.tool(
    'greenhouse_list_demographic_question_sets',
    'List all demographic question sets',
    {},
    async () => {
      try {
        const result = await client.listDemographicQuestionSets();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_demographic_question_set',
    'Get a specific demographic question set',
    {
      setId: z.number().describe('The question set ID'),
    },
    async ({ setId }) => {
      try {
        const result = await client.getDemographicQuestionSet(setId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_demographic_questions',
    'List demographic questions',
    {
      demographicQuestionSetId: z.number().optional().describe('Filter by question set ID'),
    },
    async ({ demographicQuestionSetId }) => {
      try {
        const result = await client.listDemographicQuestions({ demographicQuestionSetId });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_demographic_answers',
    'List demographic answers',
    {
      applicationId: z.number().optional().describe('Filter by application ID'),
      createdAfter: z.string().optional().describe('Filter by created date (ISO 8601)'),
      createdBefore: z.string().optional().describe('Filter by created date (ISO 8601)'),
    },
    async ({ applicationId, createdAfter, createdBefore }) => {
      try {
        const result = await client.listDemographicAnswers({ applicationId, createdAfter, createdBefore });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
