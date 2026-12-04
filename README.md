# copilot-cost-kit

A starter kit for lowering GitHub Copilot cost in VS Code. It keeps bulk, low-reasoning work (reading many files, writing boilerplate) away from your main model by sending it to cheaper models through custom subagents. Only short summaries come back to the main model, so far fewer tokens are spent on expensive context.

Copilot now bills by model and tokens consumed, so keeping file contents out of the main model's context is where the saving comes from.

## How it works

```mermaid
flowchart TD
    A[Your prompt in Copilot Chat] --> B[Main agent<br/>mid-tier model]
    B -. reads .-> I[copilot-instructions.md<br/>routing rules]
    B --> C{What kind of work?}
    C -->|Read 3+ files or big files| D[bulk-reader subagent<br/>cheap model, read-only]
    C -->|Boilerplate from a pattern| E[code-writer subagent<br/>cheap model, can edit]
    C -->|Debug, design, security| F[Main agent does it itself]
    D --> G[Short summary]
    E --> H[3-line recap]
    G --> J[Answer to you]
    H --> J
    F --> J
    B -. every file read .-> K{{Guard hook<br/>preToolUse}}
    K -->|File over 350 lines, read whole| L[Blocked: delegate or read a range]
    K -->|Small file or ranged read| M[Allowed]
    L --> C
```

In words:

1. You ask a question. The main agent reads `copilot-instructions.md`, which tells it when to delegate.
2. For bulk reading or boilerplate, it hands the job to a cheap-model subagent. The subagent reads or writes the files out of the main model's sight and returns only a short result.
3. For hard reasoning (debugging, design, security), the main agent keeps the work.
4. The guard hook is the safety net. If the agent tries to read a large file whole, the hook blocks it and tells the agent to delegate or read a smaller range.

## What's inside

| File | Purpose |
|---|---|
| `.github/agents/bulk-reader.agent.md` | Read-only subagent that scans many or large files and returns a short summary. |
| `.github/agents/code-writer.agent.md` | Subagent that writes boilerplate by copying an existing file's pattern. |
| `.github/copilot-instructions.md` | Routing rules: when to delegate, when to do it yourself, never switch to a pricier model unasked. |
| `.github/hooks/guard-large-reads.json` and `.cjs` | `preToolUse` hook that blocks whole-file reads of files over 350 lines. |
| `.github/MODEL-PLAN.md` | Which model tier to use for which task. |

## Step-by-step setup

### 1. Get the kit into your project

Copy the `.github` folder from this repo into the root of the project where you use Copilot. If you already have a `.github/copilot-instructions.md`, merge the routing rules into it instead of overwriting.

```
git clone https://github.com/mdevt1989/copilot-cost-kit
cp -r copilot-cost-kit/.github /path/to/your/project/
```

### 2. Find your model names

Open Copilot Chat in VS Code and open the model picker. Write down the exact names of two cheap models you can use. Copy them exactly as shown.

### 3. Put the names into the agents

Open both files in `.github/agents/` and replace the placeholders:

```
model: ['<CHEAP_MODEL_1>', '<CHEAP_MODEL_2>']
```

`model` accepts an ordered list, and VS Code uses the first one that is available. Use the same two names in both files, or pick a slightly stronger model for `code-writer`.

### 4. Choose your main model yourself

In the model picker, pick a fixed mid-tier model for the main chat. Avoid Auto if you need to stay away from expensive models, because docs I could find do not describe a way to exclude a model such as Opus from Auto. If your organization can restrict model access, ask the admin to disable the expensive ones.

### 5. Check that the hook is picked up

VS Code reads hook files from `.github/hooks/*.json`. Hooks are a Preview feature, so make sure they are enabled in your VS Code version. Node.js must be installed, since the hook is a small Node script.

### 6. Try it on a real task

Ask something that needs several files, for example: "Where is user authentication handled, and which files are involved?"

- Hover over the response to see which model answered.
- Look for the subagent call in the chat. If the main agent delegated, you will see `bulk-reader` being used.
- Try asking it to read a very large file whole. The guard hook should block it and redirect.

### 7. Watch your usage

After a week, compare your Copilot usage on GitHub's billing page with the week before. If the main agent rarely delegates, tighten the wording in `copilot-instructions.md`.

## Tuning

- Change the read limit: set the environment variable `COPILOT_GUARD_MAX_LINES` (default 350).
- Change which work is delegated: edit the lists in `.github/copilot-instructions.md`.
- Use a different cheap model: edit the `model` line in each agent file.

## Caveats

- The guard hook is untested inside VS Code. The exact read tool name and path key are not fully documented, so the script checks several. If it never triggers, log the stdin payload and adjust `READ_TOOLS` and the path keys in the script.
- The hook applies to all agents. Helper subagents are exempted on a best-effort basis, and `bulk-reader` is told to read in ranges so it passes either way.
- Whether the agent delegates is decided by the main model. The instructions steer it, but nothing forces it. The hook is what enforces it for large reads.
- Delegation adds latency, and cheap models can miss subtle bugs. Keep debugging, design and security-sensitive work on the main model.
- Copilot agent features change quickly. Verify behavior in your own VS Code version.

## License

MIT
