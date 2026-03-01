// app/api/standup/route.ts
// POST /api/standup — receives raw input, runs AI agent, saves to DB

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { structureStandup } from "@/lib/agents/standup-agent";
import { fetchTodaysCommits, getGitHubUsername } from "@/lib/github";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { rawInput } = await req.json();
  if (!rawInput?.trim()) {
    return NextResponse.json({ error: "Input is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Optionally fetch GitHub commits to enrich the standup
  let githubCommits = undefined;
  if (user.githubToken) {
    try {
      const username = await getGitHubUsername(user.githubToken);
      githubCommits = await fetchTodaysCommits(user.githubToken, username);
    } catch (err) {
      console.warn("GitHub fetch failed, continuing without:", err);
    }
  }

  // Fetch yesterday's standup for context
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const previousStandup = await prisma.standup.findFirst({
    where: {
      userId: user.id,
      date: { gte: yesterday },
    },
    orderBy: { date: "desc" },
  });

  // Run the AI structuring agent
  const structured = await structureStandup({
    rawText: rawInput,
    githubCommits,
    previousStandup: previousStandup
      ? { doingToday: previousStandup.doingToday }
      : undefined,
  });

  // Save to database
  const standup = await prisma.standup.create({
    data: {
      userId: user.id,
      rawInput,
      didYesterday: structured.didYesterday,
      doingToday: structured.doingToday,
      blockers: structured.blockers,
      githubCommits: githubCommits ? JSON.stringify(githubCommits) : undefined,
    },
  });

  return NextResponse.json({ standup, structured });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const standups = await prisma.standup.findMany({
    where: { userId: user.id },
    orderBy: { date: "desc" },
    take: 30,
  });

  return NextResponse.json({ standups });
}
