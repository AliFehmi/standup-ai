// lib/agents/standup-agent.ts
// The core AI agent that structures free-form developer input
// into a proper standup format using Claude

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export interface StandupInput {
  rawText: string;
  githubCommits?: GitHubCommit[];
  previousStandup?: {
    doingToday: string[];
  };
}

export interface GitHubCommit {
  message: string;
  repo: string;
  timestamp: string;
}

export interface StructuredStandup {
  didYesterday: string[];
  doingToday: string[];
  blockers: string[];
}

/**
 * Takes a developer's free-form description of their day
 * and structures it into a clean standup format.
 *
 * Optionally enriched with GitHub commits and previous standup context.
 */
export async function structureStandup(
  input: StandupInput
): Promise<StructuredStandup> {
  const systemPrompt = `You are a helpful assistant that structures developer standup updates.
Your job is to take free-form text from a developer and organize it into a clean standup format.

Return ONLY a valid JSON object with this exact shape:
{
  "didYesterday": ["string", ...],   // bullet points of what was done
  "doingToday": ["string", ...],     // bullet points of what's planned
  "blockers": ["string", ...]        // blockers, empty array if none
}

Guidelines:
- Keep each bullet concise (1 sentence max)
- Infer "didYesterday" from past tense descriptions
- Infer "doingToday" from future tense or plans mentioned
- Only add blockers if explicitly mentioned
- If GitHub commits are provided, use them to enrich "didYesterday"
- If previous standup's "doingToday" is provided, use it as context for what was planned`;

  let userMessage = `Developer's input:\n"${input.rawText}"`;

  if (input.githubCommits && input.githubCommits.length > 0) {
    userMessage += `\n\nGitHub commits from today:\n${input.githubCommits
      .map((c) => `- [${c.repo}] ${c.message}`)
      .join("\n")}`;
  }

  if (input.previousStandup) {
    userMessage += `\n\nWhat they planned yesterday:\n${input.previousStandup.doingToday
      .map((t) => `- ${t}`)
      .join("\n")}`;
  }

  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Strip markdown code fences if present
  const cleaned = text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as StructuredStandup;
}
