import { spawn } from "child_process";

const processes = [
  startProcess("server", ["run", "dev:server"]),
  startProcess("client", ["run", "dev:client", "--", "--host", "0.0.0.0"])
];

let isShuttingDown = false;

function startProcess(name, args) {
  const child = spawn("npm", args, {
    stdio: "inherit",
    shell: true
  });

  child.on("exit", (code) => {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;
    console.error(`${name} exited with code ${code ?? 0}. Stopping dev stack.`);
    shutdown(code ?? 1);
  });

  return child;
}

function shutdown(exitCode = 0) {
  for (const child of processes) {
    if (!child.killed) {
      child.kill("SIGTERM");
    }
  }

  process.exit(exitCode);
}

process.on("SIGINT", () => {
  isShuttingDown = true;
  shutdown(0);
});

process.on("SIGTERM", () => {
  isShuttingDown = true;
  shutdown(0);
});
