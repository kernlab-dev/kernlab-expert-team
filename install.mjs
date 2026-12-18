#!/usr/bin/env node
// AGENT-GEN | expert-team 全局安装器 | 2026-12-17 | risk: low
// 把仓库中的子代理、workflow、命令与团队规范安装到 ~/.zcode，使其在所有工作区可用。
// 组织规范从 kernlab-dev/.github 的快照同步；不修改目标仓库的既有代理配置，不触碰 ~/.zcode/cli/config.json。

import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  rmdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const zcodeRoot = join(homedir(), ".zcode");
const installRoot = join(zcodeRoot, "expert-team");
const flags = new Set(process.argv.slice(2));
const mode = flags.has("--uninstall") ? "uninstall" : flags.has("--check") ? "check" : "install";

const agentSource = join(repoRoot, "agents");
const commandSource = join(repoRoot, "commands", "team");
const workflowSourceDir = join(repoRoot, "workflows");
const teamStandardsSource = join(repoRoot, "standards");
const orgStandardsDest = join(installRoot, "org-standards");

const expertHome = installRoot.replace(/\\/g, "/");

function render(text) {
  return text.replaceAll("{{EXPERT_TEAM_HOME}}", expertHome);
}

function readRendered(path, transform) {
  const raw = readFileSync(path, "utf8");
  return transform ? transform(raw) : raw;
}

function sameFile(source, dest, transform) {
  try {
    return readRendered(source, transform) === readFileSync(dest, "utf8");
  } catch {
    return false;
  }
}

function listRelativeFiles(dir, prefix = "") {
  const rows = [];
  for (const name of readdirSync(dir).sort()) {
    const abs = join(dir, name);
    const rel = prefix === "" ? name : `${prefix}/${name}`;
    if (statSync(abs).isDirectory()) {
      rows.push(...listRelativeFiles(abs, rel));
    } else {
      rows.push(rel);
    }
  }
  return rows;
}

function sameDir(left, right) {
  if (!existsSync(left) || !existsSync(right)) {
    return false;
  }
  const leftFiles = listRelativeFiles(left);
  const rightFiles = listRelativeFiles(right);
  if (leftFiles.length !== rightFiles.length) {
    return false;
  }
  for (let index = 0; index < leftFiles.length; index += 1) {
    if (leftFiles[index] !== rightFiles[index]) {
      return false;
    }
    if (
      readFileSync(join(left, leftFiles[index]), "utf8") !==
      readFileSync(join(right, rightFiles[index]), "utf8")
    ) {
      return false;
    }
  }
  return true;
}

async function downloadOrgStandards(url) {
  const temp = mkdtempSync(join(tmpdir(), "expert-team-standards-"));
  try {
    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const tarball = join(temp, "standards.tar.gz");
    writeFileSync(tarball, Buffer.from(await response.arrayBuffer()));
    execFileSync("tar", ["-xzf", "standards.tar.gz"], { cwd: temp, stdio: "pipe" });
    const candidates = [join(temp, "standards")];
    for (const name of readdirSync(temp)) {
      const path = join(temp, name);
      if (statSync(path).isDirectory()) {
        candidates.push(join(path, "standards"));
      }
    }
    const dir = candidates.find((path) => existsSync(path));
    if (!dir) {
      throw new Error("归档中没有 standards/ 目录");
    }
    return { dir, temp };
  } catch (error) {
    rmSync(temp, { recursive: true, force: true });
    throw error;
  }
}

const agentFiles = readdirSync(agentSource).filter(
  (name) => name.startsWith("team-") && name.endsWith(".md"),
);
const commandFiles = readdirSync(commandSource).filter((name) => name.endsWith(".md"));
const workflowFiles = readdirSync(workflowSourceDir).filter((name) => name.endsWith(".dwf.ts"));
const teamStandardFiles = listRelativeFiles(teamStandardsSource).filter((name) =>
  name.endsWith(".md"),
);

const targets = [
  ...agentFiles.map((name) => ({
    src: join(agentSource, name),
    dest: join(zcodeRoot, "agents", name),
    transform: render,
  })),
  ...workflowFiles.map((name) => ({
    src: join(workflowSourceDir, name),
    dest: join(zcodeRoot, "workflows", name),
    transform: render,
  })),
  ...commandFiles.map((name) => ({
    src: join(commandSource, name),
    dest: join(zcodeRoot, "commands", "team", name),
    transform: render,
  })),
  ...teamStandardFiles.map((name) => ({
    src: join(teamStandardsSource, name),
    dest: join(installRoot, "standards", name),
    transform: render,
  })),
];

const standardsCandidates = [
  process.env.KERNLAB_STANDARDS_DIR?.trim(),
  join(dirname(repoRoot), ".github", "standards"),
  join("C:/CodeSource", "kernlab", ".github", "standards"),
  join(homedir(), "CodeSource", "kernlab", ".github", "standards"),
  join(repoRoot, "vendor", "kernlab-standards", "standards"),
].filter((value) => typeof value === "string" && value !== "");
const localOrgStandards = standardsCandidates
  .map((value) => resolve(value))
  .find((value) => existsSync(value));
let orgStandardsSource = localOrgStandards;
let orgStandardsLabel = localOrgStandards ?? "";
let orgStandardsTemp = "";
const remoteOverride = process.env.KERNLAB_STANDARDS_URL?.trim();
const forceRemote = process.env.KERNLAB_STANDARDS_REMOTE === "1";
if (mode !== "uninstall" && (forceRemote || remoteOverride || !orgStandardsSource)) {
  const remoteUrl =
    remoteOverride || "https://github.com/kernlab-dev/.github/archive/refs/heads/main.tar.gz";
  try {
    const fetched = await downloadOrgStandards(remoteUrl);
    orgStandardsSource = fetched.dir;
    orgStandardsLabel = remoteUrl;
    orgStandardsTemp = fetched.temp;
    console.log(`fetched   org-standards <- ${remoteUrl}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`warn      组织规范下载失败：${message}`);
  }
}

let changed = 0;

if (mode !== "uninstall") {
  for (const target of targets) {
    if (mode === "check") {
      if (sameFile(target.src, target.dest, target.transform)) {
        console.log(`ok        ${target.dest}`);
      } else {
        console.log(`stale     ${target.dest}`);
        changed += 1;
      }
      continue;
    }
    mkdirSync(dirname(target.dest), { recursive: true });
    if (sameFile(target.src, target.dest, target.transform)) {
      console.log(`unchanged ${target.dest}`);
    } else {
      writeFileSync(target.dest, readRendered(target.src, target.transform), "utf8");
      console.log(`installed ${target.dest}`);
      changed += 1;
    }
  }

  const legacyUiStandard = join(installRoot, "standards", "ui-design.md");
  if (mode === "check" && existsSync(legacyUiStandard)) {
    console.log(`stale     ${legacyUiStandard}`);
    changed += 1;
  }
  if (mode === "install" && existsSync(legacyUiStandard)) {
    rmSync(legacyUiStandard, { force: true });
    console.log(`removed   ${legacyUiStandard}`);
  }

  if (orgStandardsSource) {
    if (mode === "check") {
      if (sameDir(orgStandardsSource, orgStandardsDest)) {
        console.log(`ok        ${orgStandardsDest}`);
      } else {
        console.log(`stale     ${orgStandardsDest}`);
        changed += 1;
      }
    } else if (sameDir(orgStandardsSource, orgStandardsDest)) {
      console.log(`unchanged ${orgStandardsDest}`);
    } else {
      rmSync(orgStandardsDest, { recursive: true, force: true });
      mkdirSync(dirname(orgStandardsDest), { recursive: true });
      cpSync(orgStandardsSource, orgStandardsDest, { recursive: true });
      console.log(`synced    ${orgStandardsDest} <- ${orgStandardsLabel}`);
      changed += 1;
    }
  } else {
    console.log("warn      组织规范快照源未找到，跳过 org-standards 同步");
    console.log("         可设置 KERNLAB_STANDARDS_DIR，或确认能访问 kernlab-dev/.github");
  }
  if (orgStandardsTemp) {
    rmSync(orgStandardsTemp, { recursive: true, force: true });
  }
} else {
  for (const target of targets) {
    if (existsSync(target.dest)) {
      rmSync(target.dest, { force: true });
      console.log(`removed   ${target.dest}`);
      changed += 1;
    }
  }
  if (existsSync(installRoot)) {
    rmSync(installRoot, { recursive: true, force: true });
    console.log(`removed   ${installRoot}`);
  }
  try {
    rmdirSync(join(zcodeRoot, "commands", "team"));
    console.log(`removed   ${join(zcodeRoot, "commands", "team")}`);
  } catch {
    // 目录非空或不存在时保留，不影响卸载结果
  }
}

console.log(`\n${mode}: ${targets.length} files, ${changed} changed.`);
if (mode === "check" && changed > 0) {
  console.error("存在缺失或过期的安装，请运行：node install.mjs");
  process.exit(1);
}
if (mode === "install") {
  console.log("安装完成。重启 ZCode 后，新的子代理与 /team:* 命令才会被发现。");
}