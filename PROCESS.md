# Process: Building the Brand Name Generator MCP Server

## What I Built

A Brand Name Generator MCP server with three tools: `generate_brand_names` creates 8 creative names by combining modern tech-related prefixes and suffixes, `check_domain_availability` verifies `.com` domain status using DNS lookup, and `save_brand_name` stores favorites to a local JSON file. I deliberately kept the design simple with word-combination algorithms rather than complex AI — predictable output made debugging much easier during development.

## How Claude Code Helped

Claude Code was essential throughout the build. My initial prompt asked for a complete MCP server structure with clear parameters and return values, which gave me a solid starting point. When MCP wasn't loading, I asked Claude to check my configuration files and pinpoint the issue. For testing, I had Claude verify the server was properly registered using `claude mcp list`.

## Debugging Journey

This is where most of my time went. My first issue was the MCP server not loading — I discovered that `claude mcp add` must be run from a regular terminal, not from within an active Claude Code session. I then hit configuration confusion: I initially added the server to project scope instead of user scope and had to re-add it globally. A key lesson was learning that Claude Code must be fully restarted with `/exit` after adding MCP servers — changes don't take effect in running sessions. I used the `/mcp` command to verify server connections before testing individual tools.

## How MCP Works

MCP servers are Node.js processes that expose tools to AI assistants. They communicate with Claude Code via stdio transport. When Claude receives a request it can't handle alone, it calls the appropriate MCP tool. The server processes the request and returns structured data back to Claude. Configuration in `.claude.json` tells Claude Code which servers to connect to at startup.

## What I'd Do Differently

I would test the basic Node.js server standalone before registering it with MCP — this would isolate server bugs from configuration issues. I'd also document full path requirements more carefully, since relative paths caused early confusion. For the next iteration, I'd add social media handle checking and trademark search capabilities. The domain checker could also be improved significantly by integrating an actual WHOIS API instead of relying solely on DNS lookups.
