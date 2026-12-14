/**
 * Posts this PR's preview link as a comment, updating one already left by
 * an earlier push instead of piling up duplicates.
 *
 *   pnpm tsx scripts/comment-preview-link.ts
 */
import { getPagesContext } from "./pages-context";
import { upsertComment } from "./github-api";

const MARKER = "<!-- pr-preview-link -->";

const main = async () => {
  const { isPullRequest, prNumber } = getPagesContext();
  if (!isPullRequest || !prNumber) {
    throw new Error(
      "comment-preview-link only makes sense for a pull_request event.",
    );
  }

  const url = `https://marcllobet.github.io/PR-${prNumber}/`;
  await upsertComment(prNumber, MARKER, `🔎 Preview deployed: ${url}`);

  console.log(`Commented preview link on PR #${prNumber}: ${url}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
