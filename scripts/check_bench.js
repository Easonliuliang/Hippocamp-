#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function formatNs(ns) {
  if (ns < 1000) {
    return `${ns.toFixed(2)} ns`;
  }
  if (ns < 1_000_000) {
    return `${(ns / 1000).toFixed(2)} µs`;
  }
  return `${(ns / 1_000_000).toFixed(2)} ms`;
}

const budgetsPath = path.join(__dirname, "..", "benches", "perf_budget.json");
if (!fs.existsSync(budgetsPath)) {
  console.error(`Budget file missing: ${budgetsPath}`);
  process.exit(1);
}

const budgets = readJson(budgetsPath);
const results = [];
let failed = false;

for (const [bench, budget] of Object.entries(budgets)) {
  const estimatesPath = path.join(
    __dirname,
    "..",
    "target",
    "criterion",
    bench,
    "new",
    "estimates.json"
  );

  if (!fs.existsSync(estimatesPath)) {
    console.error(`Missing criterion output for '${bench}' at ${estimatesPath}`);
    failed = true;
    continue;
  }

  const estimates = readJson(estimatesPath);
  const meanNs = estimates.mean?.point_estimate;
  if (typeof meanNs !== "number") {
    console.error(`Unexpected estimates format for '${bench}'`);
    failed = true;
    continue;
  }

  const limit = budget.mean_ns;
  const pass = meanNs <= limit;
  if (!pass) {
    failed = true;
  }
  results.push({ bench, meanNs, limit, pass });
}

const lines = ["| Benchmark | Mean | Budget | Status |", "| --- | --- | --- | --- |"];
for (const result of results) {
  const status = result.pass ? "✅" : "⚠️";
  lines.push(
    `| ${result.bench} | ${formatNs(result.meanNs)} | ${formatNs(result.limit)} | ${status} |`
  );
  const log = `${result.bench}: ${formatNs(result.meanNs)} (budget ${formatNs(result.limit)})`;
  if (result.pass) {
    console.log(log);
  } else {
    console.error(`Regression detected - ${log}`);
  }
}

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
}

if (failed) {
  process.exit(1);
}
