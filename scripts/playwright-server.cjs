/* eslint-disable @typescript-eslint/no-require-imports */
const { spawnSync, spawn } = require("node:child_process");
const net = require("node:net");

const port = Number(process.env.PORT || 3101);
const host = "127.0.0.1";

const probe = net.createServer();
probe.once("error", () => {
  console.error(
    `Playwright refused to use occupied ${host}:${port}. Set PLAYWRIGHT_PORT to a free port or PLAYWRIGHT_BASE_URL to an explicit server.`,
  );
  process.exit(1);
});
probe.once("listening", () => {
  probe.close(() => {
    const build = spawnSync(
      process.execPath,
      ["node_modules/next/dist/bin/next", "build"],
      {
        stdio: "inherit",
        env: process.env,
      },
    );
    if (build.status !== 0) process.exit(build.status ?? 1);

    const server = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        host,
        "--port",
        String(port),
      ],
      {
        stdio: "inherit",
        env: process.env,
      },
    );
    const stop = (signal) => server.kill(signal);
    process.on("SIGINT", () => stop("SIGINT"));
    process.on("SIGTERM", () => stop("SIGTERM"));
    server.once("exit", (code) => process.exit(code ?? 0));
  });
});
probe.listen(port, host);
