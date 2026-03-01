// lib/github.ts
// Fetches today's commits from GitHub to pre-fill standup input

export interface GitHubCommit {
  message: string;
  repo: string;
  timestamp: string;
  url: string;
}

/**
 * Fetches commits made by the authenticated user today across all repos.
 * Requires a GitHub personal access token with repo scope.
 */
export async function fetchTodaysCommits(
  githubToken: string,
  username: string
): Promise<GitHubCommit[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const since = today.toISOString();

  // Search for commits by the user since start of today
  const searchUrl = `https://api.github.com/search/commits?q=author:${username}+committer-date:>=${since.split("T")[0]}&sort=committer-date&order=desc&per_page=20`;

  const response = await fetch(searchUrl, {
    headers: {
      Authorization: `Bearer ${githubToken}`,
      Accept: "application/vnd.github.cloak-preview+json",
    },
  });

  if (!response.ok) {
    console.error("GitHub API error:", response.statusText);
    return [];
  }

  const data = await response.json();

  return (data.items || []).map((item: any) => ({
    message: item.commit.message.split("\n")[0], // first line only
    repo: item.repository.full_name,
    timestamp: item.commit.committer.date,
    url: item.html_url,
  }));
}

/**
 * Fetches the authenticated GitHub user's username
 */
export async function getGitHubUsername(githubToken: string): Promise<string> {
  const response = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${githubToken}`,
    },
  });

  if (!response.ok) throw new Error("Failed to fetch GitHub user");
  const data = await response.json();
  return data.login;
}
