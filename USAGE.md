# metok usage

Lint-style encoding decl checks for XML documents, implemented in TypeScript with zero dependencies.

```sh
npx metok sample.xml
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--apply", "sample.xml"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Command-line options

| Option | Effect |
|---|---|
| `--no-output` | only the exit status matters |
| `--json` | emit a JSON array of findings |
| `--first N` | check only the first N elements |
| `--from-stdin` | take input on standard input |
| `--apply` | write fixes to a new file |
