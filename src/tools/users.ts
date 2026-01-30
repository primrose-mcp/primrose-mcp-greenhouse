/**
 * Greenhouse User Tools
 *
 * MCP tools for managing users and permissions.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerUserTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Users
  // ==========================================================================

  server.tool(
    'greenhouse_list_users',
    'List all users in Greenhouse with optional filters',
    {
      email: z.string().optional().describe('Filter by email'),
      employeeId: z.string().optional().describe('Filter by employee ID'),
      createdAfter: z.string().optional().describe('Filter by created date (ISO 8601)'),
      createdBefore: z.string().optional().describe('Filter by created date (ISO 8601)'),
      updatedAfter: z.string().optional().describe('Filter by updated date (ISO 8601)'),
      updatedBefore: z.string().optional().describe('Filter by updated date (ISO 8601)'),
      perPage: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ email, employeeId, createdAfter, createdBefore, updatedAfter, updatedBefore, perPage, page }) => {
      try {
        const result = await client.listUsers({
          email,
          employeeId,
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
    'greenhouse_get_user',
    'Get a specific user by ID',
    {
      userId: z.number().describe('The user ID'),
    },
    async ({ userId }) => {
      try {
        const result = await client.getUser(userId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_user',
    'Create a new user in Greenhouse',
    {
      firstName: z.string().describe('First name'),
      lastName: z.string().describe('Last name'),
      email: z.string().describe('Email address'),
      sendEmail: z.boolean().optional().describe('Send welcome email'),
      disableUserOnCreate: z.boolean().optional().describe('Create user as disabled'),
      employeeId: z.string().optional().describe('Employee ID'),
      officeIds: z.array(z.number()).optional().describe('Office IDs'),
      departmentIds: z.array(z.number()).optional().describe('Department IDs'),
    },
    async ({ firstName, lastName, email, sendEmail, disableUserOnCreate, employeeId, officeIds, departmentIds }) => {
      try {
        const result = await client.createUser({
          firstName,
          lastName,
          email,
          sendEmail,
          disableUserOnCreate,
          employeeId,
          officeIds,
          departmentIds,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_user',
    'Update an existing user',
    {
      userId: z.number().describe('The user ID'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      employeeId: z.string().optional().describe('Employee ID'),
      officeIds: z.array(z.number()).optional().describe('Office IDs'),
      departmentIds: z.array(z.number()).optional().describe('Department IDs'),
    },
    async ({ userId, firstName, lastName, employeeId, officeIds, departmentIds }) => {
      try {
        const result = await client.updateUser(userId, {
          firstName,
          lastName,
          employeeId,
          officeIds,
          departmentIds,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_disable_user',
    'Disable a user',
    {
      userId: z.number().describe('The user ID'),
    },
    async ({ userId }) => {
      try {
        await client.disableUser(userId);
        return formatResult({ success: true, message: 'User disabled' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_enable_user',
    'Enable a disabled user',
    {
      userId: z.number().describe('The user ID'),
    },
    async ({ userId }) => {
      try {
        await client.enableUser(userId);
        return formatResult({ success: true, message: 'User enabled' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_pending_approvals',
    'Get pending approvals for a user',
    {
      userId: z.number().describe('The user ID'),
    },
    async ({ userId }) => {
      try {
        const result = await client.getPendingApprovals(userId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // User Roles
  // ==========================================================================

  server.tool(
    'greenhouse_list_user_roles',
    'List all user roles',
    {},
    async () => {
      try {
        const result = await client.listUserRoles();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
