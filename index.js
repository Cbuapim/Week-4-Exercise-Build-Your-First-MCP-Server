// ============================================================
// Brand Name Generator - MCP Server
// An MCP server that generates creative brand names,
// checks domain availability, and saves favorites.
// ============================================================

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import dns from "node:dns/promises";
import fs from "node:fs";
import path from "node:path";

// --- File path for saved brands ---
const SAVED_BRANDS_FILE = path.join(
  path.dirname(new URL(import.meta.url).pathname),
  "saved_brands.json"
);

// ============================================================
// Helper: Load saved brands from disk
// ============================================================
function loadSavedBrands() {
  try {
    const data = fs.readFileSync(SAVED_BRANDS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    // If the file doesn't exist yet, return an empty array
    return [];
  }
}

// ============================================================
// Helper: Save brands to disk
// ============================================================
function saveBrandsToDisk(brands) {
  fs.writeFileSync(SAVED_BRANDS_FILE, JSON.stringify(brands, null, 2));
}

// ============================================================
// Helper: Generate brand names based on industry and style
// ============================================================
function generateNames(industry, style) {
  // Word pools organized by style
  const prefixes = {
    modern: ["Nova", "Flux", "Zen", "Aura", "Vex", "Nyx", "Ori", "Lux"],
    playful: ["Fizz", "Poppy", "Zippy", "Bloom", "Bouncy", "Snappy", "Doodle", "Jolly"],
    professional: ["Apex", "Prime", "Crest", "Vertex", "Pinnacle", "Summit", "Forge", "Sterling"],
  };

  const suffixes = {
    modern: ["ify", "ly", "io", "ix", "ara", "eon", "ova", "ai"],
    playful: ["oo", "bee", "pop", "loop", "ling", "ville", "land", "tastic"],
    professional: ["Corp", "Works", "Lab", "Hub", "Point", "Bridge", "Gate", "Edge"],
  };

  // Industry-inspired seed words to mix in
  const industrySeeds = {
    tech: ["Byte", "Code", "Data", "Pixel", "Cloud", "Net", "Logic", "Sync"],
    food: ["Savory", "Spice", "Harvest", "Fresh", "Zest", "Grain", "Olive", "Maple"],
    fashion: ["Thread", "Velvet", "Loom", "Stitch", "Silk", "Dapper", "Luxe", "Woven"],
    health: ["Vita", "Pulse", "Bloom", "Glow", "Thrive", "Core", "Nurture", "Revive"],
    finance: ["Ledger", "Mint", "Vault", "Capital", "Trust", "Coin", "Equity", "Fund"],
    education: ["Scholar", "Sage", "Bright", "Learn", "Quest", "Mind", "Spark", "Atlas"],
    default: ["Brand", "Mark", "Vision", "Craft", "Path", "Wave", "Link", "Rise"],
  };

  // Pick the right word pools
  const pre = prefixes[style] || prefixes.modern;
  const suf = suffixes[style] || suffixes.modern;
  const seeds = industrySeeds[industry.toLowerCase()] || industrySeeds.default;

  const names = [];
  const usedNames = new Set();

  // Strategy 1: Prefix + Suffix (4 names)
  while (names.length < 4) {
    const p = pre[Math.floor(Math.random() * pre.length)];
    const s = suf[Math.floor(Math.random() * suf.length)];
    const name = p + s;
    if (!usedNames.has(name)) {
      usedNames.add(name);
      names.push({
        name,
        explanation: `Combines "${p}" (${style} feel) with "${s}" for a memorable, ${style} brand identity.`,
      });
    }
  }

  // Strategy 2: Industry seed + Suffix (2 names)
  while (names.length < 6) {
    const seed = seeds[Math.floor(Math.random() * seeds.length)];
    const s = suf[Math.floor(Math.random() * suf.length)];
    const name = seed + s;
    if (!usedNames.has(name)) {
      usedNames.add(name);
      names.push({
        name,
        explanation: `"${seed}" signals the ${industry} industry, paired with "${s}" for a ${style} tone.`,
      });
    }
  }

  // Strategy 3: Prefix + Industry seed (2 names)
  while (names.length < 8) {
    const p = pre[Math.floor(Math.random() * pre.length)];
    const seed = seeds[Math.floor(Math.random() * seeds.length)];
    const name = p + seed;
    if (!usedNames.has(name)) {
      usedNames.add(name);
      names.push({
        name,
        explanation: `"${p}" adds ${style} energy, while "${seed}" grounds it in ${industry}.`,
      });
    }
  }

  return names;
}

// ============================================================
// Create the MCP Server
// ============================================================
const server = new McpServer({
  name: "Brand Name Generator",
  version: "1.0.0",
});

// ============================================================
// Tool 1: generate_brand_names
// Generates 8 creative brand name suggestions based on
// the given industry and style.
// ============================================================
server.tool(
  "generate_brand_names",
  "Generate 8 creative brand name suggestions for a given industry and style",
  {
    industry: z.string().describe("The industry or niche (e.g. tech, food, fashion, health, finance, education)"),
    style: z.enum(["modern", "playful", "professional"]).describe("The naming style"),
  },
  async ({ industry, style }) => {
    const names = generateNames(industry, style);

    // Format the output as readable text
    const formatted = names
      .map((n, i) => `${i + 1}. **${n.name}** — ${n.explanation}`)
      .join("\n");

    return {
      content: [
        {
          type: "text",
          text: `🎯 Brand Name Suggestions for "${industry}" (${style} style):\n\n${formatted}`,
        },
      ],
    };
  }
);

// ============================================================
// Tool 2: check_domain_availability
// Checks if a .com domain is available using DNS lookup.
// If DNS resolves, the domain is taken; if it fails, it's
// likely available.
// ============================================================
server.tool(
  "check_domain_availability",
  "Check if a .com domain is available for a brand name",
  {
    brandName: z.string().describe("The brand name to check (will be converted to a .com domain)"),
  },
  async ({ brandName }) => {
    // Normalize: lowercase, remove spaces
    const domain = brandName.toLowerCase().replace(/\s+/g, "") + ".com";

    try {
      // Try to resolve the domain — if it resolves, the domain is taken
      await dns.lookup(domain);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                domain,
                available: false,
                status: `❌ ${domain} is already taken.`,
              },
              null,
              2
            ),
          },
        ],
      };
    } catch {
      // DNS lookup failed — domain is likely available
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                domain,
                available: true,
                status: `✅ ${domain} appears to be available!`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  }
);

// ============================================================
// Tool 3: save_brand_name
// Saves a favorite brand name with its availability status
// to the local JSON file.
// ============================================================
server.tool(
  "save_brand_name",
  "Save a favorite brand name to the saved brands list",
  {
    name: z.string().describe("The brand name to save"),
    available: z.boolean().describe("Whether the .com domain is available"),
    notes: z.string().optional().describe("Optional notes about the brand name"),
  },
  async ({ name, available, notes }) => {
    const brands = loadSavedBrands();

    // Check for duplicates
    if (brands.some((b) => b.name.toLowerCase() === name.toLowerCase())) {
      return {
        content: [
          {
            type: "text",
            text: `"${name}" is already in your saved brands list.`,
          },
        ],
      };
    }

    // Add the new brand
    brands.push({
      name,
      domain: name.toLowerCase().replace(/\s+/g, "") + ".com",
      available,
      notes: notes || "",
      savedAt: new Date().toISOString(),
    });

    saveBrandsToDisk(brands);

    return {
      content: [
        {
          type: "text",
          text: `✅ Saved "${name}" to your brand list! (${brands.length} total saved)`,
        },
      ],
    };
  }
);

// ============================================================
// Resource: saved_brands
// Exposes the saved brands JSON file as an MCP resource
// so clients can read the list of favorites.
// ============================================================
server.resource(
  "saved_brands",
  "file://saved_brands.json",
  "List of saved favorite brand names with availability status",
  async () => {
    const brands = loadSavedBrands();
    return {
      contents: [
        {
          uri: "file://saved_brands.json",
          mimeType: "application/json",
          text: JSON.stringify(brands, null, 2),
        },
      ],
    };
  }
);

// ============================================================
// Start the server using stdio transport
// ============================================================
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Brand Name Generator MCP server is running!");
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
