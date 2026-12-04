// Turns the JUnit file of `npm test` into results per test case (TC-<story>-NN).
// Usage: node scripts/tc-summary.mjs <junit.xml> <out.md> <out.json>
// Writes a Markdown table (also appended to the GitHub job summary) and a JSON list
// that the agent reads to fill section 5 of the story on Azure DevOps.
// It never fails the job: the test step does that.
import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';

const [junitPath = 'junit.xml', mdPath = 'tc-summary.md', jsonPath = 'tc-results.json'] = process.argv.slice(2);

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&')
    // Node's reporter escapes quotes twice (&amp;quot;): undo the second layer.
    .replace(/&quot;/g, '"');

const attr = (attrs, name) => {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*"([^"]*)"`));
  return m ? decode(m[1]) : '';
};

// Attribute values may contain a raw ">" (Node does not escape it), so attributes
// are matched as quoted strings instead of "anything up to >".
const ATTRS = '((?:\\s+[\\w:.-]+\\s*=\\s*"[^"]*")*)\\s*';

const results = [];
if (existsSync(junitPath)) {
  const xml = readFileSync(junitPath, 'utf8');
  const re = new RegExp(`<testcase${ATTRS}(?:\\/>|>([\\s\\S]*?)<\\/testcase>)`, 'g');
  for (const m of xml.matchAll(re)) {
    const name = attr(m[1], 'name');
    const body = m[2] ?? '';
    const outcome = /<failure\b/.test(body) || /<error\b/.test(body) ? 'Failed' : /<skipped\b/.test(body) ? 'Skipped' : 'Passed';
    const tc = (name.match(/^(TC-[A-Z0-9]+-\d+)\b/i) || [])[1]?.toUpperCase() ?? null;
    const failureTag = body.match(new RegExp(`<failure${ATTRS}\\/?>`));
    const message = outcome === 'Failed' ? attr(m[1], 'failure') || attr(failureTag?.[1] ?? '', 'message') : '';
    results.push({ tc, outcome, name, message });
  }
}

const icon = { Passed: '✅ Passed', Failed: '❌ Failed', Skipped: '⏭️ Skipped' };
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const withTc = results.filter((r) => r.tc);
const without = results.filter((r) => !r.tc);
const count = (outcome) => results.filter((r) => r.outcome === outcome).length;
const failed = count('Failed');
const skipped = count('Skipped');

const run = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : '';
const sha = (process.env.GITHUB_SHA || '').slice(0, 7);

let md = '### Test results by test case\n\n';
if (results.length === 0) {
  md += '⚠️ No test results found (`' + junitPath + '` is missing or empty).\n';
} else {
  md += `${count('Passed')} passed, ${failed} failed`;
  if (skipped) md += `, ${skipped} skipped`;
  if (sha) md += ` · commit \`${sha}\``;
  if (run) md += ` · [CI run](${run})`;
  md += '\n\n| Test case | Result | Test |\n|---|---|---|\n';
  for (const r of withTc) md += `| ${r.tc} | ${icon[r.outcome]} | ${esc(r.name.slice(r.tc.length).trim())} |\n`;
  if (without.length) {
    md += '\n**Tests without a test case ID** (rename them `TC-<story>-NN …`):\n\n';
    for (const r of without) md += `- ${icon[r.outcome]} ${esc(r.name)}\n`;
  }
}

writeFileSync(mdPath, md);
writeFileSync(jsonPath, JSON.stringify({ commit: process.env.GITHUB_SHA || null, run: run || null, results }, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
console.log(md);
