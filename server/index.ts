import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { JournalDatabase } from './db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PORT = Number(process.env.PORT || 3456);
const HOST = process.env.HOST || '127.0.0.1';

const db = new JournalDatabase(ROOT_DIR);

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

function sendJson(res: http.ServerResponse, status: number, body: unknown, extraHeaders: Record<string, string> = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: http.IncomingMessage, maxBytes = 25 * 1024 * 1024): Promise<Record<string, any>> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('请求内容超过大小限制 (25MB)');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function serveStaticFile(res: http.ServerResponse, baseDir: string, relativePath: string) {
  const safePath = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.resolve(baseDir, safePath);
  if (!fullPath.startsWith(path.resolve(baseDir))) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': baseDir === db.uploadsDir ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    const cookies = parseCookies(req.headers.cookie);
    const authCfg = db.getAuthConfig();
    const isPasswordEnabled = Boolean(authCfg.passwordHash);
    const envPassLocked = Boolean((process.env.REELLEAF_PASSWORD || process.env.RINGNOTE_PASSWORD)?.trim());
    const isAuthenticated = db.verifySessionToken(cookies['reelleaf_session'] || cookies['ringnote_session']);

    // Public Auth Endpoints
    if (pathname === '/api/auth/status' && req.method === 'GET') {
      sendJson(res, 200, {
        passwordEnabled: isPasswordEnabled,
        authenticated: isAuthenticated,
        envLocked: envPassLocked,
      });
      return;
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const ok = db.verifyPassword(String(body.password || ''));
      if (!ok) {
        sendJson(res, 401, { error: '密码不正确，请重试' });
        return;
      }
      const token = db.createSessionToken();
      sendJson(
        res,
        200,
        { ok: true },
        {
          'Set-Cookie': `reelleaf_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 90}`,
        }
      );
      return;
    }

    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      sendJson(
        res,
        200,
        { ok: true },
        {
          'Set-Cookie': 'reelleaf_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
        }
      );
      return;
    }

    // Protected API & Uploaded Screenshots
    if (pathname.startsWith('/api/') || pathname.startsWith('/uploads/')) {
      if (!isAuthenticated) {
        sendJson(res, 401, { error: '手账已上锁，请先输入访问密码' });
        return;
      }
    }

    if (pathname === '/api/auth/password' && req.method === 'POST') {
      if (envPassLocked) {
        sendJson(res, 400, { error: '当前密码由服务器环境变量 REELLEAF_PASSWORD 托管' });
        return;
      }
      const body = await readJsonBody(req);
      const nextPass = body.password ? String(body.password) : null;
      db.setPassword(nextPass);
      const headers: Record<string, string> = {};
      if (nextPass) {
        const token = db.createSessionToken();
        headers['Set-Cookie'] = `reelleaf_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 90}`;
      }
      sendJson(res, 200, { ok: true, passwordEnabled: Boolean(nextPass) }, headers);
      return;
    }

    if (pathname === '/api/state' && req.method === 'GET') {
      sendJson(res, 200, db.getState());
      return;
    }

    if (pathname === '/api/state' && req.method === 'PUT') {
      const body = await readJsonBody(req);
      const saved = db.saveState(body);
      sendJson(res, 200, { ok: true, updatedAt: saved.updatedAt });
      return;
    }

    if (pathname === '/api/reset' && req.method === 'POST') {
      const seed = db.resetToSeed();
      sendJson(res, 200, seed);
      return;
    }

    if (pathname === '/api/upload' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const dataUrl = String(body.dataUrl || '');
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (!match) {
        sendJson(res, 400, { error: '仅支持图片文件（PNG / JPG / WebP / GIF / SVG）' });
        return;
      }
      const mime = match[1].toLowerCase();
      const base64Data = match[2];
      const extMap: Record<string, string> = {
        'image/png': 'png',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/webp': 'webp',
        'image/gif': 'gif',
        'image/svg+xml': 'svg',
      };
      const ext = extMap[mime] || 'png';
      const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const target = path.join(db.uploadsDir, filename);
      fs.writeFileSync(target, Buffer.from(base64Data, 'base64'));
      sendJson(res, 200, { url: `/uploads/${filename}` });
      return;
    }

    if (pathname.startsWith('/uploads/')) {
      const rel = pathname.slice('/uploads/'.length);
      serveStaticFile(res, db.uploadsDir, rel);
      return;
    }

    // Static assets
    const cleanRel = pathname === '/' ? 'index.html' : pathname.slice(1);
    const candidate = path.join(PUBLIC_DIR, cleanRel);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      serveStaticFile(res, PUBLIC_DIR, cleanRel);
      return;
    }

    serveStaticFile(res, PUBLIC_DIR, 'index.html');
  } catch (err: any) {
    console.error('[ReelLeaf Server Error]', err);
    sendJson(res, 500, { error: err?.message || '服务器内部错误' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`✨ ReelLeaf 影叶活页手账本已启动: http://${HOST}:${PORT}`);
  console.log(`📂 数据与截图保存位置: ${db.dataDir}`);
});
