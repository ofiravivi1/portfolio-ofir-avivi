---
name: mcp
description: Use when adding or changing a page or feature of
  the site that someone might ask an AI about, or anything
  under app/api/mcp.
---

# MCP server

- One route: app/api/mcp/route.ts with mcp-handler. Read the
  current Vercel and MCP docs before writing code.
- New site feature, new tool, in the same PR, when
  someone would ask an AI about it.
- One tool, one job. Clear name. The description says
  what it does and when to use it: the model reads it.
- Validate every input with zod. Errors say what to fix.
- Read-only and public data only without sign-in.
  Anything that writes or reads a user's data needs Clerk
  auth first.
- Never return secrets, keys or another user's data.
- Test in MCP Inspector: list tools, call each one with
  good and bad input. Then from Claude Code.
