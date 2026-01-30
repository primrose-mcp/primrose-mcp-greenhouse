/**
 * Greenhouse Candidate Tools
 *
 * MCP tools for managing candidates, tags, activity feeds, education, and employment.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerCandidateTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Candidates
  // ==========================================================================

  server.tool(
    'greenhouse_list_candidates',
    'List all candidates in Greenhouse with optional filters',
    {
      jobId: z.number().optional().describe('Filter by job ID'),
      email: z.string().optional().describe('Filter by email address'),
      createdAfter: z.string().optional().describe('Filter by created date (ISO 8601)'),
      createdBefore: z.string().optional().describe('Filter by created date (ISO 8601)'),
      updatedAfter: z.string().optional().describe('Filter by updated date (ISO 8601)'),
      updatedBefore: z.string().optional().describe('Filter by updated date (ISO 8601)'),
      perPage: z.number().optional().describe('Number of results per page (max 500)'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ jobId, email, createdAfter, createdBefore, updatedAfter, updatedBefore, perPage, page }) => {
      try {
        const result = await client.listCandidates({
          jobId,
          email,
          createdAfter,
          createdBefore,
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
    'greenhouse_get_candidate',
    'Get a specific candidate by ID',
    {
      candidateId: z.number().describe('The candidate ID'),
    },
    async ({ candidateId }) => {
      try {
        const result = await client.getCandidate(candidateId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_candidate',
    'Create a new candidate in Greenhouse',
    {
      firstName: z.string().describe('First name'),
      lastName: z.string().describe('Last name'),
      company: z.string().optional().describe('Current company'),
      title: z.string().optional().describe('Current title'),
      emailAddresses: z
        .array(z.object({ value: z.string(), type: z.string() }))
        .optional()
        .describe('Email addresses'),
      phoneNumbers: z
        .array(z.object({ value: z.string(), type: z.string() }))
        .optional()
        .describe('Phone numbers'),
      tags: z.array(z.string()).optional().describe('Tags to add'),
      isPrivate: z.boolean().optional().describe('Whether candidate is private'),
      recruiterEmail: z.string().optional().describe('Recruiter email'),
      coordinatorEmail: z.string().optional().describe('Coordinator email'),
    },
    async ({
      firstName,
      lastName,
      company,
      title,
      emailAddresses,
      phoneNumbers,
      tags,
      isPrivate,
      recruiterEmail,
      coordinatorEmail,
    }) => {
      try {
        const result = await client.createCandidate({
          firstName,
          lastName,
          company,
          title,
          emailAddresses,
          phoneNumbers,
          tags,
          isPrivate,
          recruiterEmail,
          coordinatorEmail,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_candidate',
    'Update an existing candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      company: z.string().optional().describe('Current company'),
      title: z.string().optional().describe('Current title'),
      emailAddresses: z
        .array(z.object({ value: z.string(), type: z.string() }))
        .optional()
        .describe('Email addresses'),
      phoneNumbers: z
        .array(z.object({ value: z.string(), type: z.string() }))
        .optional()
        .describe('Phone numbers'),
      tags: z.array(z.string()).optional().describe('Tags'),
      isPrivate: z.boolean().optional().describe('Whether candidate is private'),
    },
    async ({ candidateId, firstName, lastName, company, title, emailAddresses, phoneNumbers, tags, isPrivate }) => {
      try {
        const result = await client.updateCandidate(candidateId, {
          firstName,
          lastName,
          company,
          title,
          emailAddresses,
          phoneNumbers,
          tags,
          isPrivate,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_candidate',
    'Delete a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
    },
    async ({ candidateId }) => {
      try {
        await client.deleteCandidate(candidateId);
        return formatResult({ success: true, message: 'Candidate deleted' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_add_candidate_note',
    'Add a note to a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      userId: z.number().describe('User ID creating the note'),
      body: z.string().describe('Note content'),
      visibility: z.enum(['admin_only', 'private', 'public']).describe('Note visibility'),
    },
    async ({ candidateId, userId, body, visibility }) => {
      try {
        await client.addCandidateNote(candidateId, { userId, body, visibility });
        return formatResult({ success: true, message: 'Note added' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_add_candidate_email',
    'Add an email to a candidate record',
    {
      candidateId: z.number().describe('The candidate ID'),
      userId: z.number().describe('User ID logging the email'),
      to: z.string().describe('Recipient email'),
      from: z.string().describe('Sender email'),
      subject: z.string().describe('Email subject'),
      body: z.string().describe('Email body'),
      cc: z.array(z.string()).optional().describe('CC recipients'),
    },
    async ({ candidateId, userId, to, from, subject, body, cc }) => {
      try {
        await client.addCandidateEmail(candidateId, { userId, to, from, subject, body, cc });
        return formatResult({ success: true, message: 'Email added' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_add_candidate_attachment',
    'Add an attachment to a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      filename: z.string().describe('Filename'),
      type: z
        .enum(['resume', 'cover_letter', 'admin_only', 'take_home_test', 'offer_packet', 'other'])
        .describe('Attachment type'),
      url: z.string().optional().describe('URL to the file'),
      content: z.string().optional().describe('Base64-encoded file content'),
      contentType: z.string().optional().describe('MIME type of the content'),
    },
    async ({ candidateId, filename, type, url, content, contentType }) => {
      try {
        await client.addCandidateAttachment(candidateId, { filename, type, url, content, contentType });
        return formatResult({ success: true, message: 'Attachment added' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_candidate_activity_feed',
    'Get the activity feed for a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
    },
    async ({ candidateId }) => {
      try {
        const result = await client.getActivityFeed(candidateId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_anonymize_candidate',
    'Anonymize a candidate (GDPR compliance)',
    {
      candidateId: z.number().describe('The candidate ID'),
    },
    async ({ candidateId }) => {
      try {
        await client.anonymizeCandidate(candidateId);
        return formatResult({ success: true, message: 'Candidate anonymized' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_merge_candidates',
    'Merge two candidate records',
    {
      primaryCandidateId: z.number().describe('Primary candidate ID (kept)'),
      duplicateCandidateId: z.number().describe('Duplicate candidate ID (merged into primary)'),
    },
    async ({ primaryCandidateId, duplicateCandidateId }) => {
      try {
        await client.mergeCandidates(primaryCandidateId, duplicateCandidateId);
        return formatResult({ success: true, message: 'Candidates merged' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Candidate Education
  // ==========================================================================

  server.tool(
    'greenhouse_add_candidate_education',
    'Add education to a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      schoolId: z.number().optional().describe('School ID from reference data'),
      schoolName: z.string().optional().describe('School name (if not using ID)'),
      degreeId: z.number().optional().describe('Degree ID from reference data'),
      degree: z.string().optional().describe('Degree name (if not using ID)'),
      disciplineId: z.number().optional().describe('Discipline ID from reference data'),
      discipline: z.string().optional().describe('Discipline name (if not using ID)'),
      startDate: z.string().optional().describe('Start date (YYYY-MM-DD)'),
      endDate: z.string().optional().describe('End date (YYYY-MM-DD)'),
    },
    async ({ candidateId, schoolId, schoolName, degreeId, degree, disciplineId, discipline, startDate, endDate }) => {
      try {
        await client.addCandidateEducation(candidateId, {
          schoolId,
          schoolName,
          degreeId,
          degree,
          disciplineId,
          discipline,
          startDate,
          endDate,
        });
        return formatResult({ success: true, message: 'Education added' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_candidate_education',
    'Remove education from a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      educationId: z.number().describe('The education record ID'),
    },
    async ({ candidateId, educationId }) => {
      try {
        await client.deleteCandidateEducation(candidateId, educationId);
        return formatResult({ success: true, message: 'Education removed' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Candidate Employment
  // ==========================================================================

  server.tool(
    'greenhouse_add_candidate_employment',
    'Add employment history to a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      companyName: z.string().describe('Company name'),
      title: z.string().optional().describe('Job title'),
      startDate: z.string().optional().describe('Start date (YYYY-MM-DD)'),
      endDate: z.string().optional().describe('End date (YYYY-MM-DD)'),
    },
    async ({ candidateId, companyName, title, startDate, endDate }) => {
      try {
        await client.addCandidateEmployment(candidateId, { companyName, title, startDate, endDate });
        return formatResult({ success: true, message: 'Employment added' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_candidate_employment',
    'Remove employment from a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      employmentId: z.number().describe('The employment record ID'),
    },
    async ({ candidateId, employmentId }) => {
      try {
        await client.deleteCandidateEmployment(candidateId, employmentId);
        return formatResult({ success: true, message: 'Employment removed' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Candidate Tags
  // ==========================================================================

  server.tool(
    'greenhouse_list_candidate_tags',
    'List all candidate tags',
    {},
    async () => {
      try {
        const result = await client.listCandidateTags();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_candidate_tag',
    'Create a new candidate tag',
    {
      name: z.string().describe('Tag name'),
    },
    async ({ name }) => {
      try {
        const result = await client.createCandidateTag(name);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_candidate_tag',
    'Delete a candidate tag',
    {
      tagId: z.number().describe('The tag ID'),
    },
    async ({ tagId }) => {
      try {
        await client.deleteCandidateTag(tagId);
        return formatResult({ success: true, message: 'Tag deleted' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_add_tag_to_candidate',
    'Add a tag to a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      tagId: z.number().describe('The tag ID'),
    },
    async ({ candidateId, tagId }) => {
      try {
        await client.addTagToCandidate(candidateId, tagId);
        return formatResult({ success: true, message: 'Tag added to candidate' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_remove_tag_from_candidate',
    'Remove a tag from a candidate',
    {
      candidateId: z.number().describe('The candidate ID'),
      tagId: z.number().describe('The tag ID'),
    },
    async ({ candidateId, tagId }) => {
      try {
        await client.removeTagFromCandidate(candidateId, tagId);
        return formatResult({ success: true, message: 'Tag removed from candidate' });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
