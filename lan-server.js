'use strict';
/* lan-server.js — dependency-free LAN host for the Game Hub page.
 *
 *   node lan-server.js [port]        (default port 8765)
 *
 * What it does:
 *  1. Serves the site files (index.html and friends) over HTTP.
 *  2. Injects a tiny script into index.html that sets window.LAN_RELAY to
 *     this server's WebSocket address, which unlocks the page's
 *     "🏠 LAN (WiFi)" online mode.
 *  3. Relays game messages between two browsers by room code: one player
 *     hosts a room, the other joins with the same 5-letter code, and the
 *     server passes their JSON messages back and forth. No internet is
 *     needed — everyone just has to be on the same WiFi/LAN.
 *
 * The WebSocket implementation is a hand-rolled minimal RFC 6455 server
 * (handshake, text frames with fragmentation-tolerant receive, ping/pong,
 * close). No npm packages are required.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = parseInt(process.argv[2], 10) || 8765;
const ROOT = __dirname;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8'
};

/* ---------------- HTTP static server + LAN_RELAY injection ---------------- */
const server = http.createServer((req, res) => {
  try {
    let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath === '/') urlPath = '/index.html';
    const file = path.normalize(path.join(ROOT, urlPath));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
      if (path.basename(file) === 'index.html') {
        // Inject the LAN relay address just before the page's main script
        // (the second <script> tag; the first one is the PeerJS library),
        // so window.LAN_RELAY exists before any game code runs.
        let html = data.toString('utf8');
        const inject = '<script>window.LAN_RELAY = "ws://" + location.hostname + ":' + PORT + '";</script>\n';
        const first = html.indexOf('<script>');
        const second = first >= 0 ? html.indexOf('<script>', first + 1) : -1;
        const at = second >= 0 ? second : (first >= 0 ? first : html.length);
        html = html.slice(0, at) + inject + html.slice(at);
        data = Buffer.from(html, 'utf8');
      }
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': data.length, 'Cache-Control': 'no-cache' });
      res.end(data);
    });
  } catch (e) {
    res.writeHead(500); res.end('Server error');
  }
});

/* ---------------- Minimal WebSocket (RFC 6455) ---------------- */
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
function wsAccept(key) {
  return crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
}
function wsEncode(text) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) { header = Buffer.from([0x81, len]); }
  else if (len < 65536) { header = Buffer.alloc(4); header[0] = 0x81; header[1] = 126; header.writeUInt16BE(len, 2); }
  else { header = Buffer.alloc(10); header[0] = 0x81; header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2); }
  return Buffer.concat([header, payload]);
}
function wsEncodeControl(opcode) { return Buffer.from([0x80 | opcode, 0]); }

class WSConn {
  constructor(socket) {
    this.socket = socket;
    this.buf = Buffer.alloc(0);
    this.frag = null; // { parts: [Buffer] } while a fragmented message arrives
    this.open = true;
    this.onmessage = null;
    this.onclose = null;
    socket.on('data', d => this._feed(d));
    socket.on('close', () => this._dead());
    socket.on('error', () => this._dead());
  }
  _dead() {
    if (!this.open) return;
    this.open = false;
    if (this.onclose) this.onclose();
  }
  send(text) {
    if (!this.open) return;
    try { this.socket.write(wsEncode(text)); } catch (e) { this._dead(); }
  }
  close() {
    if (!this.open) return;
    try { this.socket.write(wsEncodeControl(0x8)); } catch (e) {}
    try { this.socket.end(); } catch (e) {}
    this._dead();
  }
  _feed(d) {
    this.buf = Buffer.concat([this.buf, d]);
    for (;;) {
      if (this.buf.length < 2) return;
      const b0 = this.buf[0], b1 = this.buf[1];
      const fin = (b0 & 0x80) !== 0, opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f, off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); off = 10; }
      let maskKey = null;
      if (masked) { if (this.buf.length < off + 4) return; maskKey = this.buf.slice(off, off + 4); off += 4; }
      if (this.buf.length < off + len) return;
      let payload = this.buf.slice(off, off + len);
      if (masked && maskKey) {
        payload = Buffer.from(payload);
        for (let i = 0; i < payload.length; i++) payload[i] ^= maskKey[i % 4];
      }
      this.buf = this.buf.slice(off + len);
      if (opcode === 0x9) { // ping -> pong
        try { this.socket.write(Buffer.from([0x8a, 0])); } catch (e) {}
        continue;
      }
      if (opcode === 0xa) continue; // pong
      if (opcode === 0x8) { this.close(); return; } // close
      if (opcode === 0x1 || opcode === 0x2 || opcode === 0x0) {
        if (opcode !== 0x0) this.frag = { parts: [payload] };
        else if (this.frag) this.frag.parts.push(payload);
        if (fin && this.frag) {
          const msg = Buffer.concat(this.frag.parts).toString('utf8');
          this.frag = null;
          if (this.onmessage) this.onmessage(msg);
        }
        continue;
      }
    }
  }
}

/* ---------------- Room relay ----------------
 * Protocol (JSON text frames):
 *   client -> server : {t:'__lan_host', code}  register a room as host
 *                      {t:'__lan_join', code}  join a room as guest
 *   server -> host   : {t:'__lan_waiting'}     room created, waiting
 *   server -> both   : {t:'__lan_open'}        paired; game traffic may begin
 *   server -> client : {t:'__lan_error', type} 'peer-unavailable' (bad code)
 *                                              'unavailable-id' (code taken / room full)
 *   server -> peer   : {t:'__lan_bye'}         the other side disconnected
 *   after pairing, every other message is relayed verbatim to the peer. */
const rooms = new Map(); // code -> { host: WSConn, guest: WSConn|null }
function relaySend(conn, obj) { if (conn) conn.send(JSON.stringify(obj)); }

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + wsAccept(key) + '\r\n\r\n'
  );
  const conn = new WSConn(socket);
  let room = null, role = null;
  conn.onmessage = text => {
    let msg;
    try { msg = JSON.parse(text); } catch (e) { return; }
    if (!msg || typeof msg !== 'object') return;
    if (!room) {
      const code = String(msg.code || '').toUpperCase();
      if (msg.t === '__lan_host') {
        if (!/^[A-Z0-9]{5}$/.test(code) || rooms.has(code)) { relaySend(conn, { t: '__lan_error', type: 'unavailable-id' }); return; }
        room = { host: conn, guest: null };
        rooms.set(code, room);
        role = 'host';
        relaySend(conn, { t: '__lan_waiting' });
      } else if (msg.t === '__lan_join') {
        const r = rooms.get(code);
        if (!r) { relaySend(conn, { t: '__lan_error', type: 'peer-unavailable' }); return; }
        if (r.guest) { relaySend(conn, { t: '__lan_error', type: 'unavailable-id' }); return; }
        room = r; role = 'guest';
        room.guest = conn;
        relaySend(room.host, { t: '__lan_open' });
        relaySend(room.guest, { t: '__lan_open' });
      }
      return;
    }
    const peer = role === 'host' ? room.guest : room.host;
    if (peer && peer.open) peer.send(text);
  };
  conn.onclose = () => {
    if (!room) return;
    const peer = role === 'host' ? room.guest : room.host;
    if (peer && peer.open) relaySend(peer, { t: '__lan_bye' });
    for (const [code, r] of rooms) if (r === room) rooms.delete(code);
    room = null;
  };
});

/* ---------------- Startup banner ---------------- */
server.listen(PORT, () => {
  const nets = os.networkInterfaces();
  const addrs = [];
  for (const name of Object.keys(nets)) {
    for (const ni of nets[name] || []) {
      if (ni.family === 'IPv4' && !ni.internal) addrs.push(ni.address);
    }
  }
  console.log('');
  console.log('  🎮 Game Hub LAN server is running!');
  console.log('');
  console.log('  On THIS computer, open:  http://localhost:' + PORT);
  for (const a of addrs) console.log('  On phones / other computers on the same WiFi, open:  http://' + a + ':' + PORT);
  console.log('');
  console.log('  Then in any online game choose:  🌐 Play Online  →  🏠 LAN (WiFi)');
  console.log('  One player creates a room, the other joins with the 5-letter code.');
  console.log('  No internet needed. Press Ctrl+C to stop the server.');
  console.log('');
});
