/**
 * The bits of the GitHub REST API the CI scripts share: a typed fetch, a PR
 * comment that's updated in place instead of piling up duplicates, and a
 * commit of generated files to a side branch.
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
  if (response.status === 404 && init?.method === undefined) return null;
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

const repoName = () => process.env.GITHUB_REPOSITORY!;

/**
 * Commits `files` (path → text) on top of `branch`, creating it as an orphan
 * branch the first time, and returns the new commit's SHA.
 */
export const commitFiles = async (
  branch: string,
  files: Record<string, string>,
  message: string,
): Promise<string> => {
  const ref: { object: { sha: string } } | null = await callApi(
    `/git/ref/heads/${branch}`,
  );
  const parent = ref?.object.sha;
  const baseTree = parent
    ? (await callApi(`/git/commits/${parent}`)).tree.sha
    : undefined;

  const tree = await callApi("/git/trees", {
    method: "POST",
    body: JSON.stringify({
      base_tree: baseTree,
      tree: Object.entries(files).map(([path, content]) => ({
        path,
        mode: "100644",
        type: "blob",
        content,
      })),
    }),
  });
  const commit = await callApi("/git/commits", {
    method: "POST",
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: parent ? [parent] : [],
    }),
  });

  await (parent
    ? callApi(`/git/refs/heads/${branch}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha }),
      })
    : callApi("/git/refs", {
        method: "POST",
        body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }),
      }));

  return commit.sha;
};

/** A raw file URL pinned to a commit, so the image never goes stale. */
export const rawUrl = (sha: string, path: string) =>
  `https://raw.githubusercontent.com/${repoName()}/${sha}/${path}`;
