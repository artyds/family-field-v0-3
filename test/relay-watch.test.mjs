import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "..", "telepathy_v0_3.js");

function envFor(root) {
  return {
    ...process.env,
    TELEPATHY_FIELD: path.join(root, "field.json"),
    TELEPATHY_RELAY_INBOX: path.join(root, "inbox"),
  };
}

function start(env) {
  return spawn(process.execPath, [script, "--relay-watch", "--as", "VIBE", "--freqs", "bus,family"], {
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function stop(child) {
  if (child.exitCode !== null || child.signalCode !== null) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    child.once("exit", finish);
    child.kill("SIGTERM");
    setTimeout(() => {
      try { child.kill("SIGKILL"); } catch {}
      setTimeout(finish, 500);
    }, 1000);
  });
}

function writeEnvelope(root, filename, id, title, body) {
  fs.writeFileSync(path.join(root, "inbox", filename), JSON.stringify({ id, title, body }));
}

function relays(root) {
  const file = path.join(root, "field.json");
  if (!fs.existsSync(file)) return [];
  const field = JSON.parse(fs.readFileSync(file, "utf8"));
  return field.impressions.filter((imp) => imp.from === "RELAY-BUS");
}

async function waitFor(label, fn, timeout = 5000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (fn()) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Timed out waiting for " + label);
}

test("relay watch mirrors id+title only, dedupes restarts, and picks up new envelopes", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "family-field-relay-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "inbox"));

  writeEnvelope(root, "001.json", "env-a", "First envelope", "BODY_MARKER_ONE");
  writeEnvelope(root, "002.json", "env-b", "Second envelope", "BODY_MARKER_TWO");
  writeEnvelope(root, "003.json", "env-c", "Third envelope", "BODY_MARKER_THREE");

  const child = start(envFor(root));
  t.after(() => stop(child));
  await waitFor("3 relay impressions", () => relays(root).length === 3);
  assert.equal(relays(root).length, 3);
  assert.ok(relays(root).every((imp) => !imp.thought.includes("BODY_MARKER")));

  await stop(child);
  const restarted = start(envFor(root));
  t.after(() => stop(restarted));
  await waitFor("stable relay count after restart", () => relays(root).length === 3);
  assert.equal(relays(root).length, 3);

  writeEnvelope(root, "004.json", "env-d", "Fourth envelope", "BODY_MARKER_FOUR");
  const added = start(envFor(root));
  t.after(() => stop(added));
  await waitFor("4 relay impressions", () => relays(root).length === 4);
  assert.equal(relays(root).length, 4);
  assert.ok(relays(root).every((imp) => !imp.thought.includes("BODY_MARKER")));

  await stop(restarted);
  await stop(added);
});

test("v0.3 selftest passes", () => {
  const result = spawnSync(process.execPath, [script, "--selftest"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /SELFTEST: PASS \(10\/10\)/);
});
