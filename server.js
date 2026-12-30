const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 3000;
const OWNER_PASSWORD = (process.env.OWNER_PASSWORD || process.env.OWNER_PIN || "1234").trim();

const ALLOWED_FILES = {
  "/": { file: "index.html", type: "text/html; charset=utf-8" },
  "/index.html": { file: "index.html", type: "text/html; charset=utf-8" },
  "/style.css": { file: "style.css", type: "text/css; charset=utf-8" },
  "/script.js": { file: "script.js", type: "application/javascript; charset=utf-8" },
  "/queen-face.jpg": { file: "queen-face.jpg", type: "image/jpeg" }
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  // Fast, reliable HTTP endpoint for Queen password login
  if (req.method === "POST" && urlPath === "/api/verify-pin") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2048) req.destroy();
    });
    req.on("end", () => {
      try {
        const data = JSON.parse(body || "{}");
        const ok = String(data.pin || "").trim() === OWNER_PASSWORD;
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok }));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }

  const entry = ALLOWED_FILES[urlPath];
  if (!entry) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const fullPath = path.join(__dirname, entry.file);
  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("File not found");
      return;
    }
    res.writeHead(200, { "Content-Type": entry.type });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });

let queenSocket = null;
let knightSocket = null;

const roomState = {
  queen: {
    online: false,
    x: 2400,
    y: 860,
    facing: 1,
    moving: false,
    riding: false,
    speaking: false,
    onPicnicMat: false,
    gownIndex: 0,
    photo: null
  },
  knight: {
    online: false,
    x: 2400,
    y: 1480,
    facing: 1,
    moving: false,
    riding: false,
    speaking: false,
    playingGuitar: false,
    photo: null
  },
  horse: {
    x: 1000,
    y: 2380,
    facing: 1,
    moving: false
  },
  queenGifts: 0
};

function sendJson(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcast(payload, except = null) {
  const str = JSON.stringify(payload);
  [queenSocket, knightSocket].forEach((client) => {
    if (client && client !== except && client.readyState === 1) {
      client.send(str);
    }
  });
}

const heartbeat = setInterval(() => {
  wss.clients.forEach((client) => {
    if (client.isAlive === false) {
      return client.terminate();
    }
    client.isAlive = false;
    client.ping();
  });
}, 10000);

wss.on("close", () => clearInterval(heartbeat));

wss.on("connection", (ws) => {
  ws.role = null;
  ws.isAlive = true;
  ws.lastActive = Date.now();

  ws.on("pong", () => {
    ws.isAlive = true;
  });

  ws.on("message", (raw) => {
    ws.lastActive = Date.now();
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === "join") {
      if (msg.role === "queen") {
        if (String(msg.pin || "").trim() !== OWNER_PASSWORD) {
          sendJson(ws, { type: "pin_invalid" });
          return;
        }
        if (queenSocket && queenSocket !== ws) {
          sendJson(queenSocket, { type: "replaced" });
          queenSocket.close();
        }
        ws.role = "queen";
        queenSocket = ws;
        roomState.queen.online = true;
        sendJson(ws, { type: "joined", role: "queen", state: roomState });
        broadcast({ type: "queen_online", online: true }, ws);
        return;
      }

      if (knightSocket && knightSocket !== ws) {
        const idleMs = Date.now() - (knightSocket.lastActive || 0);
        if (knightSocket.readyState === 1 && knightSocket.isAlive !== false && idleMs < 45000) {
          sendJson(ws, { type: "knight_busy" });
          return;
        }
        try { knightSocket.terminate(); } catch {}
        knightSocket = null;
      }

      ws.role = "knight";
      knightSocket = ws;
      roomState.knight.online = true;
      roomState.knight.x = 2400;
      roomState.knight.y = 1480;
      roomState.knight.riding = false;
      roomState.knight.speaking = false;
      roomState.knight.playingGuitar = false;
      roomState.knight.photo = null;
      sendJson(ws, { type: "joined", role: "knight", state: roomState });
      broadcast({ type: "knight_joined", knight: roomState.knight }, ws);
      return;
    }

    if (msg.type === "verify_pin") {
      if (String(msg.pin || "").trim() === OWNER_PASSWORD) {
        sendJson(ws, { type: "pin_ok" });
      } else {
        sendJson(ws, { type: "pin_invalid" });
      }
      return;
    }

    if (!ws.role) return;

    if (msg.type === "queen_photo" && ws.role === "queen") {
      if (typeof msg.dataUrl === "string" && msg.dataUrl.length < 250000) {
        roomState.queen.photo = msg.dataUrl;
        broadcast({ type: "queen_photo", dataUrl: msg.dataUrl }, ws);
      }
      return;
    }

    if (msg.type === "knight_photo" && ws.role === "knight") {
      if (typeof msg.dataUrl === "string" && msg.dataUrl.length < 250000) {
        roomState.knight.photo = msg.dataUrl;
        broadcast({ type: "knight_photo", dataUrl: msg.dataUrl }, ws);
      }
      return;
    }

    if (msg.type === "speaking") {
      if (ws.role === "queen") roomState.queen.speaking = Boolean(msg.active);
      if (ws.role === "knight") roomState.knight.speaking = Boolean(msg.active);
      broadcast({ type: "speaking", role: ws.role, active: Boolean(msg.active) }, ws);
      return;
    }

    if (msg.type === "picnic_invite" && ws.role === "knight") {
      broadcast({ type: "picnic_invite" }, ws);
      return;
    }

    if (msg.type === "picnic_state") {
      if (typeof msg.playingGuitar === "boolean" && ws.role === "knight") {
        roomState.knight.playingGuitar = msg.playingGuitar;
      }
      if (typeof msg.queenOnMat === "boolean" && ws.role === "queen") {
        roomState.queen.onPicnicMat = msg.queenOnMat;
      }
      broadcast({
        type: "picnic_state",
        playingGuitar: roomState.knight.playingGuitar,
        queenOnMat: roomState.queen.onPicnicMat
      }, ws);
      return;
    }

    if (msg.type === "move") {
      if (ws.role === "queen") {
        roomState.queen.x = Number(msg.x) || roomState.queen.x;
        roomState.queen.y = Number(msg.y) || roomState.queen.y;
        roomState.queen.facing = msg.facing === -1 ? -1 : 1;
        roomState.queen.moving = Boolean(msg.moving);
        roomState.queen.riding = Boolean(msg.riding);
      } else if (ws.role === "knight") {
        roomState.knight.x = Number(msg.x) || roomState.knight.x;
        roomState.knight.y = Number(msg.y) || roomState.knight.y;
        roomState.knight.facing = msg.facing === -1 ? -1 : 1;
        roomState.knight.moving = Boolean(msg.moving);
        roomState.knight.riding = Boolean(msg.riding);
        if (typeof msg.queenRiding === "boolean") {
          roomState.queen.riding = msg.queenRiding;
        }
      }

      if (msg.horse) {
        roomState.horse.x = Number(msg.horse.x) || roomState.horse.x;
        roomState.horse.y = Number(msg.horse.y) || roomState.horse.y;
        roomState.horse.facing = msg.horse.facing === -1 ? -1 : 1;
        roomState.horse.moving = Boolean(msg.horse.moving);
      }

      broadcast({
        type: "sync",
        from: ws.role,
        queen: {
          online: roomState.queen.online,
          x: roomState.queen.x,
          y: roomState.queen.y,
          facing: roomState.queen.facing,
          moving: roomState.queen.moving,
          riding: roomState.queen.riding,
          speaking: roomState.queen.speaking,
          onPicnicMat: roomState.queen.onPicnicMat,
          gownIndex: roomState.queen.gownIndex
        },
        knight: {
          online: roomState.knight.online,
          x: roomState.knight.x,
          y: roomState.knight.y,
          facing: roomState.knight.facing,
          moving: roomState.knight.moving,
          riding: roomState.knight.riding,
          speaking: roomState.knight.speaking,
          playingGuitar: roomState.knight.playingGuitar
        },
        horse: roomState.horse
      }, ws);
      return;
    }

    if (msg.type === "chat") {
      const text = String(msg.text || "").trim().slice(0, 200);
      if (text) {
        broadcast({ type: "chat", sender: ws.role, text });
      }
      return;
    }

    if (msg.type === "voice_note") {
      if (typeof msg.audioDataUrl === "string" && msg.audioDataUrl.startsWith("data:audio/") && msg.audioDataUrl.length < 360000) {
        broadcast({ type: "voice_note", sender: ws.role, audioDataUrl: msg.audioDataUrl });
      }
      return;
    }

    if (msg.type === "rtc_signal" && msg.signal) {
      broadcast({ type: "rtc_signal", from: ws.role, signal: msg.signal }, ws);
      return;
    }

    if (msg.type === "emote_action") {
      broadcast({
        type: "emote_action",
        role: ws.role,
        kind: String(msg.kind || ""),
        color: String(msg.color || "#ff9ec8")
      }, ws);
      return;
    }

    if (msg.type === "pick_flower") {
      broadcast({ type: "pick_flower", index: msg.index }, ws);
      return;
    }

    if (msg.type === "pick_fruit") {
      broadcast({ type: "pick_fruit", treeIdx: msg.treeIdx, fruitIdx: msg.fruitIdx }, ws);
      return;
    }

    if (msg.type === "gift_queen" && ws.role === "knight") {
      const count = Math.max(1, Math.min(99, parseInt(msg.count, 10) || 1));
      roomState.queenGifts += count;
      broadcast({ type: "gift_queen", count, total: roomState.queenGifts });
      return;
    }

    if (msg.type === "queen_gown" && ws.role === "queen") {
      roomState.queen.gownIndex = parseInt(msg.index, 10) || 0;
      broadcast({ type: "queen_gown", index: roomState.queen.gownIndex }, ws);
    }
  });

  ws.on("close", () => {
    if (ws === queenSocket) {
      queenSocket = null;
      roomState.queen.online = false;
      roomState.queen.moving = false;
      roomState.queen.speaking = false;
      roomState.queen.onPicnicMat = false;
      broadcast({ type: "queen_online", online: false });
    }
    if (ws === knightSocket) {
      knightSocket = null;
      roomState.knight.online = false;
      roomState.knight.moving = false;
      roomState.knight.riding = false;
      roomState.knight.speaking = false;
      roomState.knight.playingGuitar = false;
      roomState.knight.photo = null;
      if (roomState.queen.riding && !roomState.queen.online) {
        roomState.queen.riding = false;
        roomState.queen.x = 2400;
        roomState.queen.y = 860;
      }
      broadcast({ type: "knight_left" });
    }
  });
});

server.listen(PORT, () => {
  console.log(`Sima Queendom live server running on port ${PORT}`);
});