# Which model for what (fill in your org's model names)

| Task | Model tier | How |
|---|---|---|
| Read/summarize many files, grep-style questions | Cheapest | bulk-reader subagent |
| Boilerplate from a pattern | Cheapest/mid | code-writer subagent |
| Everyday coding, small edits, tests | Mid | Main chat, manually pick mid model (not Auto) |
| Hard debugging, design, security review | Strongest affordable | Manually pick, per-task |
| Opus-class | Avoid | Only deliberately, one task, then switch back |

Steps:
1. Open the model picker in VS Code, note exact names; replace <CHEAP_MODEL_1/2> in the agents.
2. Prefer a fixed mid model over Auto; Auto may pick pricier models and I found no way to exclude one.
3. Hover a response to see which model answered; check your AI credit usage weekly.
