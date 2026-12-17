#!/usr/bin/env node
// AGENT-GEN | expert-team 全局安装器 | 2026-12-17 | risk: low
// 把仓库中的子代理、workflow 和命令安装到 ~/.zcode，使其在所有工作区可用。
// 只管理 team-* 代理与 team-dev workflow，不触碰 ~/.zcode/cli/config.json。

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  rmdirSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const zcodeRoot = join(homedir(), ".zcode");
const flags = new Set(process.argv.slice(2));
const mode = flags.has("--uninstall") ? "uninstall" : flags.has("--check") ? "check" : "install";

const agentSource = join(repoRoot, "agents");
const commandSource = join(repoRoot, "commands", "team");
const workflowSource = join(repoRoot, "workflows", "team-dev.dwf.ts");

const agentFiles = readdirSync(agentSource).filter(
  (name) => name.startsWith("team-") && name.endsWith(".md"),
);
const commandFiles = readdirSync(commandSource).filter((name) => name.endsWith(".md"));

const targets = [
  ...agentFiles.map((name) => ({
    src: join(agentSource, name),
    dest: join(zcodeRoot, "agents", name),
  })),
  { src: workflowSource, dest: join(zcodeRoot, "workflows", "team-dev.dwf.ts") },
  ...commandFiles.map((name) => ({
    src: join(commandSource, name),
    dest: join(zcodeRoot, "commands", "team", name),
  })),
];

function sameContent(left, right) {
  try {
    return readFileSync(left, "utf8") === readFileSync(right, "utf8");
  } catch {
    return false;
  }
}

let changed = 0;
for (const target of targets) {
  if (mode === "uninstall") {
    if (existsSync(target.dest)) {
      rmSync(target.dest, { force: true });
      console.log(`removed   ${target.dest}`);
      changed += 1;
    }
    continue;
  }
  if (mode === "check") {
    if (sameContent(target.src, target.dest)) {
      console.log(`ok        ${target.dest}`);
    } else {
      console.log(`stale     ${target.dest}`);
      changed += 1;
    }
    continue;
  }
  mkdirSync(dirname(target.dest), { recursive: true });
  if (sameContent(target.src, target.dest)) {
    console.log(`unchanged ${target.dest}`);
  } else {
    copyFileSync(target.src, target.dest);
    console.log(`installed ${target.dest}`);
    changed += 1;
  }
}

if (mode === "uninstall") {
  try {
    rmdirSync(join(zcodeRoot, "commands", "team"));
    console.log(`removed   ${join(zcodeRoot, "commands", "team")}`);
  } catch {
    // 目录非空或不存在时保留，不影响卸载结果
  }
}

console.log(`\n${mode}: ${targets.length} targets, ${changed} changed.`);
if (mode === "check" && changed > 0) {
  console.error("存在缺失或过期的安装，请运行：node install.mjs");
  process.exit(1);
}
if (mode === "install") {
  console.log("安装完成。重启 ZCode 后，新的子代理与 /team:* 命令才会被发现。");
}