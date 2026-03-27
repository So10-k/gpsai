import express from "express";
import { createServer } from "http";
import cors from "cors";
import { Server } from "socket.io";
import { jwtVerify } from "jose";

const PORT = Number(process.env.PORT || 3001);
const SOCKET_SECRET = new TextEncoder().encode(
  process.env.SOCKET_SECRET || "dev-socket-secret-change-me"
);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

const app = express();
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: CORS_ORIGIN, credentials: true },
});

io.use(async (socket, next) => {
  const jwt = socket.handshake.auth?.token;
  if (!jwt || typeof jwt !== "string") {
    return next(new Error("unauthorized"));
  }
  try {
    const { payload } = await jwtVerify(jwt, SOCKET_SECRET, {
      algorithms: ["HS256"],
    });
    const teacherId = payload.sub;
    if (!teacherId) return next(new Error("unauthorized"));
    socket.data.teacherId = String(teacherId);
    next();
  } catch {
    next(new Error("unauthorized"));
  }
});

io.on("connection", (socket) => {
  const tid = socket.data.teacherId;
  socket.join(`teacher:${tid}`);
  socket.emit("connected", { room: `teacher:${tid}` });
});

const internalSecret = process.env.SOCKET_SECRET || "dev-socket-secret-change-me";

app.post("/internal/emit", (req, res) => {
  const secret = req.headers["x-socket-secret"];
  if (secret !== internalSecret) {
    return res.status(401).json({ error: "unauthorized" });
  }
  const { room, event, payload } = req.body || {};
  if (!room || !event) {
    return res.status(400).json({ error: "room and event required" });
  }
  io.to(room).emit(event, payload ?? {});
  res.json({ ok: true });
});

httpServer.listen(PORT, () => {
  console.log(`GPS AI socket server on ${PORT}`);
});
