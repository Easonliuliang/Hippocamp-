const vscode = require("vscode");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

function formatTimestamp(date = new Date()) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z");
}

function resolveStorePath(config) {
  const override = config.get("storePath");
  if (override && override.trim()) {
    return override.trim();
  }
  return path.join(os.homedir(), ".hippocamp", "memory_store.json");
}

function resolveBackupDirectory(config) {
  const override = config.get("backupDirectory");
  if (override && override.trim()) {
    return override.trim();
  }
  return path.join(os.homedir(), ".hippocamp", "backups");
}

function runCargoCommand(config, args, output) {
  return new Promise((resolve, reject) => {
    const cargoBinary = config.get("cargoBinary") || "cargo";
    const child = spawn(cargoBinary, args, {
      shell: process.platform === "win32",
      stdio: "pipe"
    });

    child.stdout.on("data", (data) => {
      output.append(data.toString());
    });
    child.stderr.on("data", (data) => {
      output.append(data.toString());
    });
    child.on("error", (error) => {
      reject(error);
    });
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`memory_cli exited with code ${code}`));
      }
    });
  });
}

async function triggerBackup(config, output, statusItem) {
  const backupDirectory = resolveBackupDirectory(config);
  const storePath = resolveStorePath(config);
  const timestamp = formatTimestamp();
  const backupPath = path.join(backupDirectory, `memory-${timestamp}.json`);

  fs.mkdirSync(backupDirectory, { recursive: true });

  const args = [
    "run",
    "--quiet",
    "--bin",
    "memory_cli",
    "--",
    "snapshot",
    backupPath,
    "--store",
    storePath
  ];

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: "Hippocamp backup",
      cancellable: false
    },
    async () => {
      await runCargoCommand(config, args, output);
    }
  );

  const when = new Date().toLocaleString();
  statusItem.tooltip = `Last backup: ${when}\n${backupPath}`;
  vscode.window.showInformationMessage(`Hippocamp backup saved to ${backupPath}`);
}

async function importSnapshot(config, output) {
  const storePath = resolveStorePath(config);
  const backupDirectory = resolveBackupDirectory(config);

  const selection = await vscode.window.showOpenDialog({
    canSelectFolders: false,
    canSelectMany: false,
    filters: { JSON: ["json"] },
    openLabel: "Import snapshot"
  });
  if (!selection || selection.length === 0) {
    return;
  }

  const snapshotPath = selection[0].fsPath;
  const timestamp = formatTimestamp();
  const preflightPath = path.join(
    backupDirectory,
    `memory-pre-rollback-${timestamp}.json`
  );
  fs.mkdirSync(backupDirectory, { recursive: true });

  const args = [
    "run",
    "--quiet",
    "--bin",
    "memory_cli",
    "--",
    "rollback",
    snapshotPath,
    "--store",
    storePath,
    "--backup",
    preflightPath
  ];

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: "Restoring Hippocamp snapshot",
      cancellable: false
    },
    async () => {
      await runCargoCommand(config, args, output);
    }
  );

  vscode.window.showInformationMessage(
    `Snapshot imported. Previous store saved to ${preflightPath}`
  );
}

function activate(context) {
  const output = vscode.window.createOutputChannel("Hippocamp");
  const statusItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    100
  );
  statusItem.text = "$(database) Hippocamp";
  statusItem.tooltip = "Trigger a Hippocamp backup";
  statusItem.command = "hippocamp.triggerBackup";
  statusItem.show();

  const triggerBackupCommand = vscode.commands.registerCommand(
    "hippocamp.triggerBackup",
    async () => {
      const config = vscode.workspace.getConfiguration("hippocamp");
      try {
        await triggerBackup(config, output, statusItem);
      } catch (error) {
        output.appendLine(String(error));
        vscode.window.showErrorMessage(
          `Failed to create Hippocamp backup: ${error.message || error}`
        );
      }
    }
  );

  const importSnapshotCommand = vscode.commands.registerCommand(
    "hippocamp.importSnapshot",
    async () => {
      const config = vscode.workspace.getConfiguration("hippocamp");
      try {
        await importSnapshot(config, output);
      } catch (error) {
        output.appendLine(String(error));
        vscode.window.showErrorMessage(
          `Failed to import Hippocamp snapshot: ${error.message || error}`
        );
      }
    }
  );

  context.subscriptions.push(output);
  context.subscriptions.push(statusItem);
  context.subscriptions.push(triggerBackupCommand);
  context.subscriptions.push(importSnapshotCommand);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate
};
