/**
 * Greenhouse Organization Tools
 *
 * MCP tools for managing departments, offices, and custom fields.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { GreenhouseClient } from '../client.js';
import { formatError, formatResult } from '../utils/formatters.js';

export function registerOrganizationTools(server: McpServer, client: GreenhouseClient): void {
  // ==========================================================================
  // Departments
  // ==========================================================================

  server.tool(
    'greenhouse_list_departments',
    'List all departments',
    {},
    async () => {
      try {
        const result = await client.listDepartments();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_department',
    'Get a specific department by ID',
    {
      departmentId: z.number().describe('The department ID'),
    },
    async ({ departmentId }) => {
      try {
        const result = await client.getDepartment(departmentId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_department',
    'Create a new department',
    {
      name: z.string().describe('Department name'),
      parentId: z.number().optional().describe('Parent department ID'),
      externalId: z.string().optional().describe('External ID for HRIS integration'),
    },
    async ({ name, parentId, externalId }) => {
      try {
        const result = await client.createDepartment({ name, parentId, externalId });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_department',
    'Update a department',
    {
      departmentId: z.number().describe('The department ID'),
      name: z.string().describe('Department name'),
      parentId: z.number().optional().describe('Parent department ID'),
      externalId: z.string().optional().describe('External ID for HRIS integration'),
    },
    async ({ departmentId, name, parentId, externalId }) => {
      try {
        const result = await client.updateDepartment(departmentId, { name, parentId, externalId });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Offices
  // ==========================================================================

  server.tool(
    'greenhouse_list_offices',
    'List all offices',
    {},
    async () => {
      try {
        const result = await client.listOffices();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_office',
    'Get a specific office by ID',
    {
      officeId: z.number().describe('The office ID'),
    },
    async ({ officeId }) => {
      try {
        const result = await client.getOffice(officeId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_office',
    'Create a new office',
    {
      name: z.string().describe('Office name'),
      parentId: z.number().optional().describe('Parent office ID'),
      locationName: z.string().optional().describe('Location display name'),
      primaryContactUserId: z.number().optional().describe('Primary contact user ID'),
      externalId: z.string().optional().describe('External ID for HRIS integration'),
    },
    async ({ name, parentId, locationName, primaryContactUserId, externalId }) => {
      try {
        const result = await client.createOffice({
          name,
          parentId,
          location: locationName ? { name: locationName } : undefined,
          primaryContactUserId,
          externalId,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_office',
    'Update an office',
    {
      officeId: z.number().describe('The office ID'),
      name: z.string().describe('Office name'),
      parentId: z.number().optional().describe('Parent office ID'),
      locationName: z.string().optional().describe('Location display name'),
      primaryContactUserId: z.number().optional().describe('Primary contact user ID'),
      externalId: z.string().optional().describe('External ID for HRIS integration'),
    },
    async ({ officeId, name, parentId, locationName, primaryContactUserId, externalId }) => {
      try {
        const result = await client.updateOffice(officeId, {
          name,
          parentId,
          location: locationName ? { name: locationName } : undefined,
          primaryContactUserId,
          externalId,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Custom Fields
  // ==========================================================================

  server.tool(
    'greenhouse_list_custom_fields',
    'List all custom fields',
    {
      fieldType: z.string().optional().describe('Filter by field type (job, candidate, application, offer, etc.)'),
    },
    async ({ fieldType }) => {
      try {
        const result = await client.listCustomFields(fieldType);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_custom_field',
    'Get a specific custom field by ID',
    {
      customFieldId: z.number().describe('The custom field ID'),
    },
    async ({ customFieldId }) => {
      try {
        const result = await client.getCustomField(customFieldId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_custom_field',
    'Create a new custom field',
    {
      name: z.string().describe('Field name'),
      fieldType: z.string().describe('Field type (job, candidate, application, offer, etc.)'),
      valueType: z.string().describe('Value type (short_text, long_text, yes_no, single_select, etc.)'),
      private: z.boolean().optional().describe('Whether field is private'),
      required: z.boolean().optional().describe('Whether field is required'),
      description: z.string().optional().describe('Field description'),
      exposeInJobBoardApi: z.boolean().optional().describe('Expose in job board API'),
      apiOnly: z.boolean().optional().describe('Only accessible via API'),
    },
    async ({ name, fieldType, valueType, private: isPrivate, required, description, exposeInJobBoardApi, apiOnly }) => {
      try {
        const result = await client.createCustomField({
          name,
          fieldType,
          valueType,
          private: isPrivate,
          required,
          description,
          exposeInJobBoardApi,
          apiOnly,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_custom_field',
    'Update a custom field',
    {
      customFieldId: z.number().describe('The custom field ID'),
      name: z.string().optional().describe('Field name'),
      private: z.boolean().optional().describe('Whether field is private'),
      required: z.boolean().optional().describe('Whether field is required'),
      description: z.string().optional().describe('Field description'),
      exposeInJobBoardApi: z.boolean().optional().describe('Expose in job board API'),
    },
    async ({ customFieldId, name, private: isPrivate, required, description, exposeInJobBoardApi }) => {
      try {
        const result = await client.updateCustomField(customFieldId, {
          name,
          private: isPrivate,
          required,
          description,
          exposeInJobBoardApi,
        });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_custom_field',
    'Delete a custom field',
    {
      customFieldId: z.number().describe('The custom field ID'),
    },
    async ({ customFieldId }) => {
      try {
        await client.deleteCustomField(customFieldId);
        return formatResult({ success: true, message: 'Custom field deleted' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_list_custom_field_options',
    'List options for a custom field',
    {
      customFieldId: z.number().describe('The custom field ID'),
    },
    async ({ customFieldId }) => {
      try {
        const result = await client.listCustomFieldOptions(customFieldId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_create_custom_field_option',
    'Create an option for a custom field',
    {
      customFieldId: z.number().describe('The custom field ID'),
      name: z.string().describe('Option name'),
      priority: z.number().optional().describe('Display priority'),
      externalId: z.string().optional().describe('External ID'),
    },
    async ({ customFieldId, name, priority, externalId }) => {
      try {
        const result = await client.createCustomFieldOption(customFieldId, { name, priority, externalId });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_update_custom_field_option',
    'Update a custom field option',
    {
      customFieldId: z.number().describe('The custom field ID'),
      optionId: z.number().describe('The option ID'),
      name: z.string().describe('Option name'),
      priority: z.number().optional().describe('Display priority'),
      externalId: z.string().optional().describe('External ID'),
    },
    async ({ customFieldId, optionId, name, priority, externalId }) => {
      try {
        const result = await client.updateCustomFieldOption(customFieldId, optionId, { name, priority, externalId });
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_delete_custom_field_option',
    'Delete a custom field option',
    {
      customFieldId: z.number().describe('The custom field ID'),
      optionId: z.number().describe('The option ID'),
    },
    async ({ customFieldId, optionId }) => {
      try {
        await client.deleteCustomFieldOption(customFieldId, optionId);
        return formatResult({ success: true, message: 'Custom field option deleted' });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ==========================================================================
  // Email Templates
  // ==========================================================================

  server.tool(
    'greenhouse_list_email_templates',
    'List all email templates',
    {},
    async () => {
      try {
        const result = await client.listEmailTemplates();
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'greenhouse_get_email_template',
    'Get a specific email template by ID',
    {
      templateId: z.number().describe('The email template ID'),
    },
    async ({ templateId }) => {
      try {
        const result = await client.getEmailTemplate(templateId);
        return formatResult(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
