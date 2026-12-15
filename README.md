# metok

Lint-style encoding decl checks for XML documents, implemented in TypeScript with zero dependencies.

Encoding decl checks for XML documents (typescript, single file, no dependencies)

## Documentation

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)
- [Releases](https://github.com/tahuq/metok/releases)
- [Wiki](https://github.com/tahuq/metok/wiki)

## The problem

Edge cases drive this project. Example one: external entities can read local files if the parser resolves them (XXE). Example two: CDATA sections and escaped text are equivalent after parsing.

## Quick start

```sh
npx metok sample.xml
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--apply", "sample.xml"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Checks

- Namespace prefixes are arbitrary; only the URI identifies the namespace.
- Attribute order is not significant, so canonical form needs sorting.
- An XML declaration's encoding must match the actual bytes.
- Whitespace between elements may or may not be significant.

## Setup

```sh
npm install github:tahuq/metok
```

Zero dependencies; requires Node 20 or newer.

## Command-line options

| Option | Effect |
|---|---|
| `--no-output` | only the exit status matters |
| `--json` | emit a JSON array of findings |
| `--first N` | check only the first N elements |
| `--from-stdin` | take input on standard input |
| `--apply` | write fixes to a new file |

## Not supported

No automatic repair of broken elements; they are listed instead.

## Reporting issues

Pull requests should add a test that fails before the fix.

## Reference

External entities can read local files if the parser resolves them (XXE). CDATA sections and escaped text are equivalent after parsing. Namespace prefixes are arbitrary; only the URI identifies the namespace. Attribute order is not significant, so canonical form needs sorting. An XML declaration's encoding must match the actual bytes. Whitespace between elements may or may not be significant.

## Example run

```
[FIXABLE] metok element=1 external entities can read local files if the parser resolve
[WARN] metok element=2 CDATA sections and escaped text are equivalent after parsing
[OK] metok element=3 namespace prefixes are arbitrary; only the URI identifies th
[OK] metok element=4 attribute order is not significant, so canonical form needs 
[WARN] metok element=5 an XML declaration's encoding must match the actual bytes
[WARN] metok element=6 whitespace between elements may or may not be significant
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Unclear input is flagged rather than interpreted. Fails closed; options open it up. Everything is a command-line option.

## Releases

- 0.1.0 published as a GitHub release.
