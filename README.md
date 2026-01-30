# Greenhouse MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/greenhouse)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for Greenhouse, enabling AI assistants to manage recruiting workflows, candidates, job postings, interviews, and hiring processes.

## Features

- **Jobs** - Job posting management
- **Candidates** - Candidate profile management
- **Applications** - Application tracking
- **Interviews** - Interview scheduling and management
- **Offers** - Offer creation and management
- **Users** - User and recruiter management
- **Organization** - Organization settings and structure
- **Reference** - Reference data (sources, stages, etc.)

## Quick Start

The recommended way to use this MCP server is through the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  service: 'greenhouse',
  headers: {
    'X-Greenhouse-API-Key': 'your-harvest-api-key'
  }
});
```

## Manual Installation

If you prefer to run the MCP server directly:

```bash
# Clone the repository
git clone https://github.com/primrose-ai/primrose-mcp-greenhouse.git
cd primrose-mcp-greenhouse

# Install dependencies
npm install

# Run locally
npm run dev
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Greenhouse-API-Key` | Your Greenhouse Harvest API key |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Greenhouse-On-Behalf-Of` | User ID for audit trail |

## Available Tools

### Job Tools
- List jobs
- Get job details
- Create jobs
- Update jobs
- Job posts management
- Job stages

### Candidate Tools
- List candidates
- Get candidate details
- Create candidates
- Update candidates
- Candidate tags
- Candidate attachments
- Activity feed

### Application Tools
- List applications
- Get application details
- Create applications
- Update applications
- Move applications between stages
- Reject applications

### Interview Tools
- List interviews
- Schedule interviews
- Update interviews
- Interview feedback
- Scorecards
- Interview kits

### Offer Tools
- List offers
- Create offers
- Update offers
- Offer approvals
- Offer documents

### User Tools
- List users
- Get user details
- Create users
- Disable users
- User permissions

### Organization Tools
- Departments
- Offices
- Custom fields
- Job boards
- Approval flows

### Reference Tools
- Sources
- Rejection reasons
- Stages
- Tags
- Activity types
- Email templates

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Type checking
npm run typecheck

# Linting
npm run lint
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Greenhouse API Documentation](https://developers.greenhouse.io/)
- [Greenhouse Harvest API](https://developers.greenhouse.io/harvest.html)
- [Model Context Protocol](https://modelcontextprotocol.io)

## License

MIT
