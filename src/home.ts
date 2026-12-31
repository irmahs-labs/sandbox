import type { Experiment } from "./experiments.ts";

const escape = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const item = ({ description, slug, title }: Experiment) =>
  `<li><a href="/${slug}/">${escape(title)}</a><p>${escape(description)}</p></li>`;

/** The home page: a list of every experiment */
export const homePage = (experiments: readonly Experiment[]) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Sandbox</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<style>
:root { color-scheme: light dark; font-family: system-ui, sans-serif; line-height: 1.5; }
body { max-width: 40rem; margin: 0 auto; padding: 3rem 1.25rem; }
ul { list-style: none; padding: 0; }
li { padding: 1rem 0; border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent); }
li a { font-size: 1.2rem; font-weight: 600; }
li p { margin: 0.25rem 0 0; }
footer { margin-top: 3rem; font-size: 0.9rem; display: flex; flex-wrap: wrap; gap: 1rem; }
a { color: inherit; }
</style>
</head>
<body>
<main>
<h1>Sandbox</h1>
<p>Irma's experiments. Anything here can break or disappear.</p>
${experiments.length > 0 ? `<ul>\n${experiments.map(item).join("\n")}\n</ul>` : "<p>No experiments yet.</p>"}
</main>
<footer>
<a href="https://irmahs.dev">irmahs.dev</a>
<a href="https://irmahs.dev/legal">Legal notice</a>
<a href="https://irmahs.dev/privacy">Privacy</a>
<a href="https://irmahs.dev/terms">Terms of use</a>
<a href="https://irmahs.dev/cookies">Cookies</a>
</footer>
</body>
</html>
`;
