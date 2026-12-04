# copilot-cost-kit

A small starter kit for lowering GitHub Copilot token cost in VS Code by sending bulk, low-reasoning work to cheaper models through custom subagents. Inspired by the idea of delegating I/O-heavy work (reading many files, writing boilerplate) away from the most expensive model.

## What's inside

- `.github/agents/bulk-reader.agent.md` - read-only subagent that scans many or large files and returns a short summary.
- `.github/agents/code-writer.agent.md` - subagent that writes boilerplate by copying an existing file's pattern.
- `.github/copilot-instructions.md` - tells the main agent when to delegate and when to do the work itself.
- `.github/MODEL-PLAN.md` - which model tier to use for which task.

## Setup

1. Copy the `.github` folder into your repo root.
2. Open the VS Code model picker and note the exact names of your cheap models.
3. In both `.agent.md` files, replace `<CHEAP_MODEL_1>` and `<CHEAP_MODEL_2>` with those names. `model` accepts an ordered list; VS Code uses the first available.
4. Prefer a fixed mid-tier model for the main chat over Auto if you need to avoid expensive models.

## Caveats

- Delegation adds latency and cheap models can miss subtle bugs. Keep debugging, design and security-sensitive work on the main model.
- Auto mode may pick pricier models; check your organization's model access settings.
- Verify behavior in your own VS Code version; Copilot agent features change quickly.

## License

MIT
