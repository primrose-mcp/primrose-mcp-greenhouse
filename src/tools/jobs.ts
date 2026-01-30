/**
 * Greenhouse Job Tools
 *
 * MCP tools for managing jobs, job openings, job posts, and job stages.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerJobTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Jobs
  // ==========================================================================

  server.tool(
    'greenhouse_list_jobs',
    'List all jobs in Greenhouse with optional filters',
    {
      status: z.enum(['open', 'closed', 'draft']).optional().describe('Filter by job status'),
      departmentId: z.number().optional().describe('Filter by department ID'),
      officeId: z.number().optional().describe('Filter by office ID'),
      perPage: z.number().optional().describe('Number of results per page (max 500)'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ status, departmentId, officeId, perPage, page }) => {
      try {
        const result = await client.listJobs({ status, departmentId, officeId, perPage, page });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_job',
    'Get a specific job by ID',
    {
      jobId: z.number().describe('The job ID'),
    },
    async ({ jobId }) => {
      try {
        const result = await client.getJob(jobId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_job',
    'Create a new job in Greenhouse',
    {
      name: z.string().describe('Job title'),
      templateJobId: z.number().optional().describe('Template job ID to copy from'),
      requisitionId: z.string().optional().describe('Requisition ID'),
      notes: z.string().optional().describe('Internal notes'),
      officeIds: z.array(z.number()).optional().describe('Office IDs'),
      departmentId: z.number().optional().describe('Department ID'),
      numberOfOpenings: z.number().optional().describe('Number of openings'),
    },
    async ({ name, templateJobId, requisitionId, notes, officeIds, departmentId, numberOfOpenings }) => {
      try {
        const result = await client.createJob({
          name,
          templateJobId,
          requisitionId,
          notes,
          officeIds,
          departmentId,
          numberOfOpenings,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_job',
    'Update an existing job',
    {
      jobId: z.number().describe('The job ID'),
      name: z.string().optional().describe('Job title'),
      requisitionId: z.string().optional().describe('Requisition ID'),
      notes: z.string().optional().describe('Internal notes'),
      status: z.enum(['open', 'closed']).optional().describe('Job status'),
      officeIds: z.array(z.number()).optional().describe('Office IDs'),
      departmentId: z.number().optional().describe('Department ID'),
    },
    async ({ jobId, name, requisitionId, notes, status, officeIds, departmentId }) => {
      try {
        const result = await client.updateJob(jobId, {
          name,
          requisitionId,
          notes,
          status,
          officeIds,
          departmentId,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_job_stages',
    'List stages for a specific job',
    {
      jobId: z.number().describe('The job ID'),
    },
    async ({ jobId }) => {
      try {
        const result = await client.listJobStages(jobId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_hiring_team',
    'Get the hiring team for a job',
    {
      jobId: z.number().describe('The job ID'),
    },
    async ({ jobId }) => {
      try {
        const result = await client.getHiringTeam(jobId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_add_hiring_team_member',
    'Add a member to a job hiring team',
    {
      jobId: z.number().describe('The job ID'),
      userId: z.number().describe('The user ID to add'),
      responsible: z.boolean().optional().describe('Whether the user is the responsible recruiter'),
    },
    async ({ jobId, userId, responsible }) => {
      try {
        await client.addHiringTeamMember(jobId, { userId, responsible });
        return formatResult({ success: true, message: 'Hiring team member added' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_remove_hiring_team_member',
    'Remove a member from a job hiring team',
    {
      jobId: z.number().describe('The job ID'),
      userId: z.number().describe('The user ID to remove'),
    },
    async ({ jobId, userId }) => {
      try {
        await client.removeHiringTeamMember(jobId, userId);
        return formatResult({ success: true, message: 'Hiring team member removed' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Job Openings
  // ==========================================================================

  server.tool(
    'greenhouse_list_job_openings',
    'List all job openings',
    {
      jobId: z.number().optional().describe('Filter by job ID'),
      status: z.enum(['open', 'closed']).optional().describe('Filter by status'),
      perPage: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ jobId, status, perPage, page }) => {
      try {
        const result = await client.listJobOpenings({ jobId, status, perPage, page });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_job_opening',
    'Get a specific job opening',
    {
      jobId: z.number().describe('The job ID'),
      openingId: z.number().describe('The opening ID'),
    },
    async ({ jobId, openingId }) => {
      try {
        const result = await client.getJobOpening(jobId, openingId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_job_openings',
    'Create new job openings',
    {
      jobId: z.number().describe('The job ID'),
      numberOfOpenings: z.number().optional().describe('Number of openings to create'),
      openingIds: z.array(z.string()).optional().describe('Custom opening IDs'),
      targetStartDate: z.string().optional().describe('Target start date (YYYY-MM-DD)'),
    },
    async ({ jobId, numberOfOpenings, openingIds, targetStartDate }) => {
      try {
        const result = await client.createJobOpenings({
          jobId,
          numberOfOpenings,
          openingIds,
          targetStartDate,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_job_opening',
    'Update a job opening',
    {
      openingId: z.number().describe('The opening ID'),
      status: z.enum(['open', 'closed']).optional().describe('Opening status'),
      closeReasonId: z.number().optional().describe('Close reason ID'),
      targetStartDate: z.string().optional().describe('Target start date (YYYY-MM-DD)'),
    },
    async ({ openingId, status, closeReasonId, targetStartDate }) => {
      try {
        const result = await client.updateJobOpening(openingId, {
          status,
          closeReasonId,
          targetStartDate,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Job Posts
  // ==========================================================================

  server.tool(
    'greenhouse_list_job_posts',
    'List all job posts',
    {
      jobId: z.number().optional().describe('Filter by job ID'),
      live: z.boolean().optional().describe('Filter by live status'),
      active: z.boolean().optional().describe('Filter by active status'),
      perPage: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ jobId, live, active, perPage, page }) => {
      try {
        const result = await client.listJobPosts({ jobId, live, active, perPage, page });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_job_post',
    'Get a specific job post',
    {
      jobPostId: z.number().describe('The job post ID'),
    },
    async ({ jobPostId }) => {
      try {
        const result = await client.getJobPost(jobPostId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_job_post',
    'Update a job post',
    {
      jobPostId: z.number().describe('The job post ID'),
      title: z.string().optional().describe('Job post title'),
      location: z.string().optional().describe('Location'),
      content: z.string().optional().describe('Job post content (HTML)'),
    },
    async ({ jobPostId, title, location, content }) => {
      try {
        const result = await client.updateJobPost(jobPostId, { title, location, content });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_job_post_status',
    'Set a job post to live or offline',
    {
      jobPostId: z.number().describe('The job post ID'),
      status: z.enum(['live', 'offline']).describe('Job post status'),
    },
    async ({ jobPostId, status }) => {
      try {
        const result = await client.updateJobPostStatus(jobPostId, status);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Approval Flows
  // ==========================================================================

  server.tool(
    'greenhouse_list_job_approval_flows',
    'List approval flows for a job',
    {
      jobId: z.number().describe('The job ID'),
    },
    async ({ jobId }) => {
      try {
        const result = await client.listJobApprovalFlows(jobId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_approval_flow',
    'Get a specific approval flow',
    {
      approvalFlowId: z.number().describe('The approval flow ID'),
    },
    async ({ approvalFlowId }) => {
      try {
        const result = await client.getApprovalFlow(approvalFlowId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_request_approvals',
    'Request approvals for a job or offer',
    {
      requestType: z.enum(['open_job', 'offer']).describe('Type of approval request'),
      jobId: z.number().optional().describe('Job ID (for job approvals)'),
      offerId: z.number().optional().describe('Offer ID (for offer approvals)'),
      requestedByUserId: z.number().optional().describe('User requesting approval'),
    },
    async ({ requestType, jobId, offerId, requestedByUserId }) => {
      try {
        const result = await client.requestApprovals({
          requestType,
          jobId,
          offerId,
          requestedByUserId,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
