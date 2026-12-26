# Launch Readiness Simulator

Turn a product spec into a measurable rollout, a risk decision and a Markdown launch brief.

## Run offline

Download and extract the repository, then open **index.html** in a modern browser. No install, build, server, account or key is required. Keep the folders together. Choose the scenario title to switch presets or start a custom spec. Each scenario keeps a separate draft in this tab. Export before reloading.

Try the billing preset. Open the Block count, document the retry test and change its verdict. Then cut daily traffic to 100 under Experiment and watch power fall. Export brief captures the current decision, including blockers.

## Optional BYOK

Off by default. Enable BYOK and choose **Edit spec → AI review** to send only the proposed change plus a fixed instruction to OpenAI Chat Completions (gpt-4.1-mini). This requires internet and provider access, may incur charges and can fail under browser or provider restrictions. Suggestions never change the local plan.

The app holds the key in memory, clears it on disable or page exit, and never stores, exports or logs it. Browser tools and extensions can inspect client requests. Use a trusted device and avoid confidential specs. The app ignores environment files.

## Architecture and assumptions

- **presets/data.js** contains four fixtures and a generic fallback. Classic scripts avoid local file fetches. The first matching keyword group suggests defaults. Review the replacement checkbox before saving.
- **model.js** handles dates, scoring, thresholds and fixed-horizon estimates. Start at 100, deduct 18 per Block, 5 per Mitigate and 10 below 80% power. Any Block vetoes launch. Missing or invalid inputs suspend scoring.
- **app.js** renders the interface, charts, Markdown and optional review. **style.css** handles responsive layout. Run **node --test** from the root with Node 22+ for dependency-free tests using simulated DOM controls and a mock provider.

Power uses an approximate two-sided normal test at 5% significance. For baseline p, absolute lift d, q = p + d and treatment fraction r, V = p(1−p)/(1−r) + q(1−q)/r. Required total N = ceil(V × (1.96 + 0.841621)² / d²). Planned power sums both rejection tails at shift d × √(planned N / V). Counts assume independent users, disjoint exclusions, constant traffic and no novelty-period data. Validate sparse events and delayed outcomes separately.

## Intentional v1 cuts

No persistent projects, collaboration, telemetry, live monitoring, automatic rollback, sequential testing or multi-arm experiments. Thresholds are planning rules. Validate fixture assumptions and outcome windows before using the [launch checklist](docs/launch-checklist.md).
