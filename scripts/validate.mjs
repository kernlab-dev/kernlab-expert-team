import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const errors = [];

function check(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

const agentFiles = readdirSync(join(root, "agents")).filter((name) => name.endsWith(".md"));
check(agentFiles.length > 0, "agents/: no agent markdown files");
for (const name of agentFiles) {
  const text = read(join("agents", name));
  check(text.startsWith("---\n"), `agents/${name}: missing frontmatter`);
  check(/^name:\s*\S+/m.test(text), `agents/${name}: missing name`);
  check(/^description:\s*\S+/m.test(text), `agents/${name}: missing description`);
  check(/^## 规范加载（必须）/m.test(text), `agents/${name}: missing standards section`);
}

const workflowFiles = readdirSync(join(root, "workflows")).filter((name) => name.endsWith(".dwf.ts"));
check(workflowFiles.length > 0, "workflows/: no workflow files");
for (const name of workflowFiles) {
  const text = read(join("workflows", name));
  check(text.startsWith("/* zcode-workflow\n"), `workflows/${name}: missing metadata block`);
  check(text.includes("\n*/\n"), `workflows/${name}: unterminated metadata block`);
}

const commandFiles = readdirSync(join(root, "commands", "team")).filter((name) => name.endsWith(".md"));
check(commandFiles.length > 0, "commands/team/: no command files");
for (const name of commandFiles) {
  const text = read(join("commands", "team", name));
  check(text.startsWith("---\n"), `commands/team/${name}: missing frontmatter`);
  check(text.includes("$ARGUMENTS"), `commands/team/${name}: missing $ARGUMENTS`);
}

for (const path of [
  "install.mjs",
  "standards/INDEX.md",
  "standards/team-baseline.md",
  "standards/ui/README.md",
  "standards/ui/direction.md",
  "standards/ui/interaction.md",
  "standards/ui/accessibility.md",
  "standards/ui/content.md",
  "standards/ui/review.md",
  ".gitattributes",
]) {
  check(existsSync(join(root, path)), `missing ${path}`);
}

const pkg = JSON.parse(read("package.json"));
check(pkg.name === "kernlab-expert-team", "package.json: unexpected name");
check(typeof pkg.version === "string" && pkg.version.length > 0, "package.json: missing version");

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(
  `validate ok: ${agentFiles.length} agents, ${workflowFiles.length} workflows, ${commandFiles.length} commands`,
);