// app/dashboard/page.tsx
// Main page — standup input form + today's structured output

"use client";

import { useState } from "react";

interface StructuredStandup {
  didYesterday: string[];
  doingToday: string[];
  blockers: string[];
}

export default function DashboardPage() {
  const [rawInput, setRawInput] = useState("");
  const [result, setResult] = useState<StructuredStandup | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rawInput.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/standup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawInput }),
      });

      if (!res.ok) throw new Error("Failed to structure standup");
      const data = await res.json();
      setResult(data.structured);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">StandupAI</h1>
          <p className="mt-1 text-gray-500">
            Describe your day in plain English. We'll structure it.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="e.g. Yesterday I finished the auth flow and fixed that annoying session bug. Today I'm starting on the dashboard. No blockers."
            rows={5}
            className="w-full rounded-xl border border-gray-200 bg-white p-4 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <button
            type="submit"
            disabled={loading || !rawInput.trim()}
            className="w-full rounded-xl bg-indigo-600 py-3 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {loading ? "Structuring..." : "Generate Standup →"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}

        {/* Structured Output */}
        {result && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
            <h2 className="font-semibold text-gray-900 text-lg">Your Standup</h2>

            <Section
              emoji="✅"
              title="What I did"
              items={result.didYesterday}
            />
            <Section
              emoji="🎯"
              title="What I'm doing today"
              items={result.doingToday}
            />
            <Section
              emoji="🚧"
              title="Blockers"
              items={result.blockers.length > 0 ? result.blockers : ["None"]}
              muted={result.blockers.length === 0}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function Section({
  emoji,
  title,
  items,
  muted = false,
}: {
  emoji: string;
  title: string;
  items: string[];
  muted?: boolean;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
        {emoji} {title}
      </h3>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li
            key={i}
            className={`text-sm ${muted ? "text-gray-400 italic" : "text-gray-700"}`}
          >
            {!muted && "• "}{item}
          </li>
        ))}
      </ul>
    </div>
  );
}
