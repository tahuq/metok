// Encoding decl checks for XML documents (typescript, single file, no dependencies)
import { readFileSync } from "node:fs";

export interface Finding {
  unit: number;
  line: number;
  message: string;
}

const DECL = /<\?xml\b[^?]*\?>/gi;
const KNOWN = new Set([
  "utf-8", "utf-16", "utf-16le", "utf-16be", "iso-8859-1", "iso-8859-15",
  "us-ascii", "ascii", "windows-1252", "shift_jis", "euc-jp", "gb2312", "big5",
]);

function lineAt(text: string, index: number): number {
  return text.slice(0, index).split("\n").length;
}

function scan(text: string): Finding[] {
  const out: Finding[] = [];
  const bom = text.startsWith("﻿");
  const body = bom ? text.slice(1) : text;
  const decls = [...body.matchAll(DECL)];
  if (decls.length === 0) {
    out.push({ unit: 1, line: 1, message: "no XML declaration, readers must guess the encoding" });
    return out;
  }
  decls.forEach((m, i) => {
    const unit = i + 1;
    const at = m.index ?? 0;
    const line = lineAt(body, at);
    if (i > 0) {
      out.push({ unit, line, message: "XML declaration is not at the start of the document" });
      return;
    }
    if (at > 0) {
      out.push({ unit, line, message: "text or whitespace before the XML declaration" });
    }
    const enc = /\bencoding\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(m[0]);
    if (enc === null) {
      out.push({ unit, line, message: "declaration has no encoding attribute" });
      return;
    }
    const name = (enc[1] ?? enc[2] ?? "").trim();
    const key = name.toLowerCase();
    if (name === "") {
      out.push({ unit, line, message: "encoding attribute is empty" });
    } else if (!KNOWN.has(key)) {
      out.push({ unit, line, message: `unrecognised encoding name ${name}` });
    } else if (bom && key !== "utf-8" && !key.startsWith("utf-16")) {
      out.push({ unit, line, message: `byte order mark present but encoding is declared as ${name}` });
    }
  });
  return out;
}

export function check(text: string): Finding[] {
  return scan(text).sort((a, b) => {
    if (a.line !== b.line) {
      return a.line - b.line;
    }
    return a.message < b.message ? -1 : a.message > b.message ? 1 : 0;
  });
}

const NAME = "metok";

function render(f: Finding, file: string): string {
  return `${file}:${f.line}: [decl ${f.unit}] ${f.message}`;
}

export function run(args: string[]): number {
  const file = args[0];
  if (args.length !== 1 || file === undefined || file.startsWith("--")) {
    console.error("usage: metok FILE");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    console.error(`${NAME}: cannot read ${file}`);
    return 2;
  }
  const findings = check(text);
  if (findings.length === 0) {
    console.log(`${NAME}: ok`);
    return 0;
  }
  for (const f of findings) {
    console.log(render(f, file));
  }
  return 1;
}
