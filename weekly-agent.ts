// lib/agents/weekly-agent.ts
// Agent that generates a weekly summary from the week's standups

import Anthropic from "@anthropic-ai/sdk";
import { StructuredStandup } from "./standup-agent";

const client = new Anthropic();

export interface WeeklyReportInput {
  standups: Array<{
    date: string;
    structured: StructuredStandup;
  }>;
  userName: string;
}

export interface WeeklyReport {
  summary: string;
  highlights: string[];
  carried: string[];
}

/**
 * Takes the week's standups and generates a narrative weekly summary.
 * Useful for async teams, 1:1s, and personal reflection.
 */
export async function generateWeeklyReport(
  input: WeeklyReportInput
): Promise<WeeklyReport> {
  const systemPrompt = `You are a helpful assistant that generates insightful weekly engineering summaries.
Given a developer's daily standups for the week, create a concise weekly report.

Return ONLY a valid JSON object with this shape:
{
  "summary": "A 2-3 sentence narrative of the week",
  "highlights": ["key achievement 1", "key achievement 2", ...],
  "carried": ["thing still in progress going into next week", ...]
}`;

  const standupsText = input.standups
    .map(
      (s) =>
        `${s.date}:\n  Did: ${s.structured.didYesterday.join(", ")}\n  Planned: ${s.structured.doingToday.join(", ")}\n  Blockers: ${s.structured.blockers.join(", ") || "none"}`
    )
    .join("\n\n");

  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: `Weekly standups for ${input.userName}:\n\n${standupsText}`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  const cleaned = text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as WeeklyReport;
}
