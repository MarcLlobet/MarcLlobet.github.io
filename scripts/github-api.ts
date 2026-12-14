/**
 * The bits of the GitHub REST API the CI scripts share: a typed fetch and a
 * PR comment that's updated in place instead of piling up duplicates.
 */
type Comment = { id: number; body?: string };

export const callApi = async (path: string, init?: RequestInit) => {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is required.");
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo) throw new Error("GITHUB_REPOSITORY is required.");

  const response = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(
      `GitHub API ${path} failed: ${response.status} ${await response.text()}`,
    );
  }
  return response.json();
};

/** Posts `body` on the PR, or edits the comment already carrying `marker`. */
export const upsertComment = async (
  prNumber: number,
  marker: string,
  body: string,
) => {
  const text = `${marker}\n${body}`;
  const comments: Comment[] = await callApi(`/issues/${prNumber}/comments`);
  const existing = comments.find((comment) => comment.body?.includes(marker));

  if (existing) {
    await callApi(`/issues/comments/${existing.id}`, {
      method: "PATCH",
      body: JSON.stringify({ body: text }),
    });
  } else {
    await callApi(`/issues/${prNumber}/comments`, {
      method: "POST",
      body: JSON.stringify({ body: text }),
    });
  }
};
