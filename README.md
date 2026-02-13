# Brand Name Generator MCP Server

An MCP (Model Context Protocol) server that generates creative brand names and checks `.com` domain availability. Built for entrepreneurs and marketers who need to quickly brainstorm brand names and verify if their desired domains are available — all from within Claude Code or Claude Desktop.

## Installation

```bash
cd ~/Desktop/mcp-projects/brand-name-generator
npm install
```

Then register the server with Claude Code:

```bash
claude mcp add brand-name-generator node ~/Desktop/mcp-projects/brand-name-generator/index.js
```

## Usage Examples

1. **Generate brand names** — *"Generate brand names for a fitness app in a modern style"*
   Returns 8 creative name suggestions with explanations tailored to your industry and style (modern, playful, or professional).

2. **Check domain availability** — *"Check if Nyxeon.com is available"*
   Verifies whether the `.com` domain is registered using a DNS lookup.

3. **Save favorites** — *"Save the brand name Novaify"*
   Stores your favorite brand names in a local file for later reference.

## Tools

| Tool | Description |
|------|-------------|
| `generate_brand_names` | Generates 8 brand names for a given industry and style |
| `check_domain_availability` | Checks if a `.com` domain is taken |
| `save_brand_name` | Saves a favorite brand name with optional notes |

## Limitations

- **Domain checking** uses a simple DNS lookup, which may not catch all edge cases (e.g., parked or reserved domains).
- **Name generation** relies on word-combination algorithms (prefix/suffix patterns), not AI-powered creativity.
