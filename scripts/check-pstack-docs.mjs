#!/usr/bin/env node

// Checks pstack against itself and against Capy:
// - pstack/README.md and pstack/docs/guide name real skills, link real files and anchors, and count the tree right.
// - Every $skill mention is a pstack skill or a Capy built-in.
// - Every model id the docs name is one setup-pstack uses.
// - No Cursor-only name survives anywhere under pstack/ except docs/capy-mapping.md (the translation table).
// - Every skill has a frontmatter name matching its folder and a description Capy accepts, and plugin.json is valid.
// Exits 1 on any problem.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PSTACK = join(ROOT, "pstack");
const GUIDE = "docs/guide";
const MAPPING = "docs/capy-mapping.md";
const SETUP = join(PSTACK, "skills", "setup-pstack", "SKILL.md");

// Capy built-in skills a pstack doc may name with $. Add a name only after docs.capy.ai/skills or the agent's skill list shows it.
const BUILT_IN = new Set([
  "artifact", "capy-docs", "capy-setup", "computer-use", "find-mcp-server", "gh-stack", "issues",
  "make-a-deck", "make-a-page", "make-a-prototype", "paper", "plan", "spreadsheets",
]);

// Cursor-only names. docs/capy-mapping.md gives the Capy form of each.
const CURSOR_TERMS = [
  ["the Task tool", /\bTask (tool|subagent|call)s?\b|`Task`/],
  ["subagent_type", /subagent_type/],
  ["generalPurpose", /generalPurpose/],
  ["readonly: true", /readonly: (true|false)/],
  ["environment: cloud/local", /environment: "(cloud|local)"/],
  ["cloud_base_branch", /cloud_base_branch/],
  ["run_in_background", /run_in_background/],
  ["file_attachments", /file_attachments/],
  ["AskQuestion", /AskQuestion/],
  ["todolist tool", /\btodo ?list\b/i],
  ["Cursor model slug", /(?<![\w/])(claude-(opus|fable|sonnet|haiku)-\d[\w.-]*|gemini-\d[\w.-]*|grok-\d[\w.-]*)/],
  ["Gemini", /\bgemini\b/i],
  ["inherit-parent", /inherit-parent/],
  ["pstack-models.mdc", /pstack-models\.mdc/],
  [".cursor paths", /\.cursor\/|\.cursor-plugin/],
  ["agent-transcripts", /agent-transcripts/],
  ["Bugbot", /Bugbot/i],
  ["Cursor cloud agents", /[Cc]loud [Aa]gents?\b/],
  ["Cursor Automations", /Cursor [Aa]utomations?|cursor\.(sh|com)\/automations|update_state|SendToUser/],
  ["Cursor Projects", /Cursor Projects?\b/],
  ["Custom Mode", /Custom Mode/i],
  ["/loop", /(^|[\s`(])\/loop\b/m],
  ["create-skill", /\bcreate-skill\b/],
  ["cursor-team-kit", /cursor-team-kit/],
  ["control-ui/control-cli", /\bcontrol-(ui|cli)\b/],
  ["Origin CLI", /\borigin pr\b/],
  ["Graphite", /\bGraphite\b|`gt`/],
  ["Grok Bot", /Grok Bot/],
  ["watch-pr", /watch-pr/],
];
const LINT_EXEMPT = new Set([MAPPING, "LICENSE", "skills/deslop/LICENSE"]);
const LINT_SKIP_DIR = /(^|\/)(test|node_modules)(\/|$)/;
const LINT_EXT = /\.(md|sh|json|yaml|yml|tsv|mjs|ts)$/;

const SMALL = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
// "The twenty-three playbooks" claims the whole set. "Three playbooks scale it up" names a subset, so it is not checked.
const CLAIM = /\b(?:(all|has|of|ships|the|with) )?(\d+|[a-z]+(?:-[a-z]+)?) (short )?(skills|principles|playbooks)\b/gi;
const INVOKE = /(?<=^|[\s`("'>*])\$([a-z][a-z0-9]*(?:-[a-z0-9]+)*)(?![\w/(-])/gm;
const LINK = /\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g;
const MODEL_ID = /\b(?:anthropic|openai|google|xai|moonshotai|zai|deepseek|qwen|minimax|meta|nvidia)\/[a-z0-9][\w.-]*\w/g;
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function names(dir, keep) {
  return existsSync(dir) ? readdirSync(dir).filter((name) => keep(join(dir, name))).sort() : [];
}
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
const isSkill = (path) => existsSync(join(path, "SKILL.md"));
const isMarkdown = (path) => path.endsWith(".md") && statSync(path).isFile();

const skills = names(join(PSTACK, "skills"), isSkill);
const principles = skills.filter((name) => name.startsWith("principle-"));
const commands = skills.filter((name) => !name.startsWith("principle-"));
const playbooks = names(join(PSTACK, "skills", "poteto-mode", "playbooks"), isMarkdown).map((name) => name.slice(0, -3));
const docs = ["README.md", ...names(join(PSTACK, GUIDE), isMarkdown).map((name) => `${GUIDE}/${name}`)];
const text = new Map(docs.map((doc) => [doc, readFileSync(join(PSTACK, doc), "utf8")]));
const setup = readFileSync(SETUP, "utf8");

const problems = [];
const lineIn = (body, index) => body.slice(0, index).split("\n").length;
const fail = (doc, index, message) => problems.push(`${doc}:${lineIn(text.get(doc), index)} ${message}`);

function toNumber(word) {
  if (/^\d+$/.test(word)) return Number(word);
  const [tens, unit] = word.toLowerCase().split("-");
  if (unit === undefined && SMALL.includes(tens)) return SMALL.indexOf(tens);
  const ones = unit === undefined ? 0 : SMALL.indexOf(unit);
  return TENS.indexOf(tens) > 1 && ones >= 0 && ones < 10 ? TENS.indexOf(tens) * 10 + ones : undefined;
}

function anchors(path) {
  const seen = new Map();
  const found = new Set();
  let fenced = false;
  for (const line of readFileSync(join(PSTACK, path), "utf8").split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = !fenced && line.match(/^#{1,6}\s+(.*?)\s*$/);
    if (!heading) continue;
    const plain = heading[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "");
    const slug = plain.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
    const repeat = seen.get(slug) ?? 0;
    seen.set(slug, repeat + 1);
    found.add(repeat ? `${slug}-${repeat}` : slug);
  }
  return found;
}

const expected = {
  skills: [skills.length, commands.length],
  principles: [principles.length],
  playbooks: [playbooks.length],
};
const named = new Map(docs.map((doc) => [doc, new Set()]));
let invocations = 0;
let links = 0;

for (const [doc, body] of text) {
  for (const { 0: match, 1: whole, 2: word, 3: short, 4: noun, index } of body.matchAll(CLAIM)) {
    const claimed = toNumber(word);
    const kind = short ? "principles" : noun.toLowerCase();
    if ((whole || short) && claimed !== undefined && !expected[kind].includes(claimed)) {
      fail(doc, index, `says "${match}", but the tree has ${expected[kind].join(" or ")}`);
    }
  }
  for (const { 1: name, index } of body.matchAll(INVOKE)) {
    invocations++;
    if (skills.includes(name)) named.get(doc).add(name);
    else if (!BUILT_IN.has(name)) fail(doc, index, `names $${name}, which no pstack skill or listed Capy built-in provides`);
  }
  for (const { 1: href, index } of body.matchAll(LINK)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue;
    links++;
    const [target, anchor] = href.split("#");
    const path = target ? posix.normalize(posix.join(posix.dirname(doc), target)).replace(/\/$/, "") : doc;
    const skill = path.match(/^skills\/([^/]+)\/SKILL\.md$/);
    if (skill) named.get(doc).add(skill[1]);
    if (!existsSync(join(PSTACK, path))) fail(doc, index, `links to ${href}, which does not exist`);
    else if (anchor && path.endsWith(".md") && !anchors(path).has(anchor)) {
      fail(doc, index, `links to ${href}, but ${path} has no heading with that anchor`);
    }
  }
  for (const { 0: id, index } of body.matchAll(MODEL_ID)) {
    if (!setup.includes(id)) fail(doc, index, `names model ${id}, which setup-pstack does not use`);
  }
}

const readme = text.get("README.md");
for (const skill of skills) {
  if (!readme.includes(`(./skills/${skill}/SKILL.md)`)) problems.push(`README.md does not list skill ${skill}`);
}
for (const playbook of playbooks) {
  if (!readme.includes(`(./skills/poteto-mode/playbooks/${playbook}.md)`)) problems.push(`README.md does not list playbook ${playbook}`);
}

let linted = 0;
for (const path of walk(PSTACK)) {
  const rel = relative(PSTACK, path).split("\\").join("/");
  if (LINT_EXEMPT.has(rel) || LINT_SKIP_DIR.test(rel) || !LINT_EXT.test(rel)) continue;
  linted++;
  const body = readFileSync(path, "utf8");
  for (const [term, re] of CURSOR_TERMS) {
    const global = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    for (const { index } of body.matchAll(global)) {
      problems.push(`${rel}:${lineIn(body, index)} names ${term}, a Cursor-only name. Use its Capy form from ${MAPPING}`);
    }
  }
}

for (const skill of skills) {
  const body = readFileSync(join(PSTACK, "skills", skill, "SKILL.md"), "utf8");
  const front = body.match(/^---\n([\s\S]*?)\n---/);
  if (!SKILL_NAME.test(skill) || skill.length > 64) problems.push(`skills/${skill}: folder name Capy would skip`);
  if (!front) { problems.push(`skills/${skill}/SKILL.md has no frontmatter`); continue; }
  const name = front[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  if (name !== skill) problems.push(`skills/${skill}/SKILL.md frontmatter name is ${name ?? "missing"}`);
  const block = front[1].match(/^description:\s*(>-?|\|-?)?\s*\n?([\s\S]*?)(?=^\w[\w-]*:|$(?![\s\S]))/m);
  const description = block ? block[2].replace(/^\s+/gm, "").replace(/\n/g, " ").replace(/^"|"$/g, "").trim() : "";
  if (!description) problems.push(`skills/${skill}/SKILL.md has no description`);
  else if (description.length > 1024) problems.push(`skills/${skill}/SKILL.md description is ${description.length} chars, over Capy's 1,024`);
}

const manifest = JSON.parse(readFileSync(join(PSTACK, "plugin.json"), "utf8"));
if (manifest.name !== "pstack") problems.push("plugin.json name is not pstack");
if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? "")) problems.push("plugin.json has no semver version");
if (!manifest.description || manifest.description.length > 1024) problems.push("plugin.json description is missing or over 1,024 chars");
const icon = manifest.extensions?.["ai.capy"]?.icon;
if (icon && (!existsSync(join(PSTACK, icon)) || statSync(join(PSTACK, icon)).size > 256 * 1024)) {
  problems.push(`plugin.json icon ${icon} is missing or over Capy's 256 KiB`);
}

const inDocs = new Set([...named.values()].flatMap((set) => [...set]));
const inGuide = new Set(docs.filter((doc) => doc !== "README.md").flatMap((doc) => [...named.get(doc)]));
const unnamed = commands.filter((name) => !inGuide.has(name));
console.log(
  `tree: ${skills.length} skills (${commands.length} commands, ${principles.length} principles), ${playbooks.length} playbooks`,
);
console.log(
  `docs: ${docs.length} files, ${invocations} $skill mentions, ${links} relative links, ` +
    `${commands.filter((name) => inDocs.has(name)).length} of ${commands.length} commands named, ` +
    `${commands.length - unnamed.length} of ${commands.length} in the guide; lint: ${linted} files`,
);
if (unnamed.length > 0) console.log(`note: the guide never names ${unnamed.map((name) => `$${name}`).join(", ")}`);
for (const problem of problems) console.log(`FAIL ${problem}`);
console.log(`${problems.length} problems`);
if (problems.length > 0) process.exit(1);
