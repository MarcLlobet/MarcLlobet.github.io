/**
 * Picks the PR preview pages to audit — the home page, its first project and
 * /design — and hands them to the workflow as the `urls` step output.
 *
 *   pnpm tsx scripts/lighthouse/urls.ts
 */
import { appendFileSync } from "node:fs";
import { getPagesContext } from "../pages-context";

const main = async () => {
  const { isPullRequest, basePath } = getPagesContext();
  if (!isPullRequest) throw new Error("Only PR previews are audited.");

  const base = `https://marcllobet.github.io${basePath}`;
  // A fresh query string skips the Pages CDN's copy of the previous deploy.
  const fresh = `?lhci=${process.env.GITHUB_SHA ?? Date.now()}`;

  const home = await (await fetch(`${base}/${fresh}`)).text();
  const project = home.match(
    new RegExp(`href="${basePath}(/projects/[^"#?]+)"`),
  )?.[1];

  const urls = [
    `${base}/${fresh}`,
    ...(project ? [`${base}${project}${fresh}`] : []),
    `${base}/design${fresh}`,
  ];

  const output = process.env.GITHUB_OUTPUT;
  if (!output) throw new Error("GITHUB_OUTPUT is required.");
  appendFileSync(output, `urls<<EOF\n${urls.join("\n")}\nEOF\n`);
  console.log(urls.join("\n"));
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
