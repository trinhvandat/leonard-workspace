// PM2 process definition for Leonard's Garden.
//
// Runs the Next.js standalone server (`server.js`, emitted by
// `output: "standalone"`). PM2 keeps it alive, restarts it on crash and after
// a reboot (once `pm2 save` + `pm2 startup` are set up), and collects logs.
//
// The server binds 127.0.0.1 only — it is never reachable from the Internet
// directly; all public traffic arrives through Nginx (see deploy/nginx).
module.exports = {
  apps: [
    {
      name: "garden",
      script: "server.js",
      // Single instance is plenty for a static-content site; bump to "max"
      // + exec_mode "cluster" only if traffic ever warrants it.
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        // Next standalone reads HOSTNAME/PORT. Bind loopback so only Nginx
        // (the reverse proxy) can reach the app.
        HOSTNAME: "127.0.0.1",
        PORT: "3000",
      },
      max_memory_restart: "400M",
      // Restart policy: back off if the process is crash-looping.
      autorestart: true,
      max_restarts: 10,
      restart_delay: 2000,
    },
  ],
};
