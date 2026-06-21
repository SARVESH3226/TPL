const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();
  const httpServer = http.createServer(server);
  
  // Custom Socket.io Broker
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  let sharedState = null;

  io.on("connection", (socket) => {
    console.log(`[Socket] New connection: ${socket.id}`);

    // Immediately push latest server-cached state to new tabs/clients
    if (sharedState) {
      socket.emit("state-update", sharedState);
    }

    // Broadcast state updates from coordinator
    socket.on("state-change", (newState) => {
      sharedState = newState;
      socket.broadcast.emit("state-update", newState);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  // Proxy all other routes directly to Next.js
  server.all(/.*/, (req, res) => {
    return handle(req, res);
  });

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`> Turf Titans Server listening at http://localhost:${PORT}`);
  });
});
