# agent-sandbox

A small sample app (a shop directory) for an **agentic delivery trial**:

customer ticket on Azure DevOps → an agent clarifies it on the ticket → story, acceptance criteria and test plan → code and tests → human review and merge → deploy.

**Sample data only.** Every shop, place and phone number is made up. Nothing here belongs to a client.

## Run

No dependencies. Node 22.8 or later.

```sh
npm test            # tests + coverage gate (80% of the lines in src/lib)
npm run tc-summary  # results grouped by test case
```

To view the app, serve the folder with any static server and open `index.html`.

## Rules of the trial

| Rule | How |
|---|---|
| Every change goes through a pull request | Ruleset on `main`: PR required, 1 approval from the code owner, CI `test` green, no bypass, no force push |
| The agent never merges | The agent works through a GitHub App with no admin rights. A human approves and merges |
| Tests prove test cases | Each test name starts with the ID of the test case it proves: `TC-<story>-NN …`. The test plan itself lives in the story on Azure DevOps |
| Results go back to the story | CI posts a table of results by test case on the PR and keeps `tc-results.json` as an artifact. The agent copies it to the story |
| Deploy | GitHub Pages serves `main`. A merge is a deploy to the trial's "staging" |
| Branch names | `agent/AB<story id>-<short-slug>` |

## Layout

| Path | What |
|---|---|
| `src/lib/` | Pure logic (tested, coverage gate applies) |
| `src/ui/` | Browser code and styles |
| `tests/` | `node:test` tests named after test cases |
| `scripts/tc-summary.mjs` | JUnit → results by test case |
| `.github/workflows/ci.yml` | Tests, coverage, results table, PR comment |
