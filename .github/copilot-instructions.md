# Model and cost policy

Budget is limited. Keep the main model for reasoning; delegate bulk work.

Delegate to the `bulk-reader` subagent when:
- an answer needs reading 3 or more files, or any file over ~300 lines
- you only need a summary, a location, or a list of usages

Delegate to the `code-writer` subagent when:
- the task is boilerplate that mirrors an existing file (give it the spec and the reference path)

Do it yourself (main model) when:
- debugging, architecture, refactoring, security or concurrency-sensitive code
- editing a small, known piece of code

Never switch to a premium/most expensive model on your own. Ask first.
After delegating, trust the summary; do not re-read the same files.
