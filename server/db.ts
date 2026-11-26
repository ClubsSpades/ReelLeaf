import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { createInitialSeed } from './seed.ts';

export interface AuthConfig {
  passwordHash: string | null;
  salt: string;
  sessionSecret: string;
}

export class JournalDatabase {
  private db: DatabaseSync;
  public readonly dataDir: string;
  public readonly uploadsDir: string;
  private readonly publicDir: string;

  constructor(rootDir: string) {
    this.dataDir = path.join(rootDir, 'data');
    this.uploadsDir = path.join(this.dataDir, 'uploads');
    this.publicDir = path.join(rootDir, 'public');

    fs.mkdirSync(this.uploadsDir, { recursive: true });
    const legacyPath = path.join(this.dataDir, 'ringnote.sqlite');
    const dbPath = fs.existsSync(legacyPath)
      ? legacyPath
      : path.join(this.dataDir, 'reelleaf.sqlite');
    this.db = new DatabaseSync(dbPath);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS kv_store (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    this.ensureInitialized();
  }

  private ensureInitialized() {
    const existing = this.getRaw('binder_state');
    if (!existing) {
      const seed = createInitialSeed(this.publicDir);
      this.setRaw('binder_state', JSON.stringify(seed));
    }

    const authRaw = this.getRaw('auth_config');
    const envPass = (process.env.REELLEAF_PASSWORD || process.env.RINGNOTE_PASSWORD)?.trim();
    if (!authRaw) {
      const salt = crypto.randomBytes(16).toString('hex');
      const sessionSecret = crypto.randomBytes(32).toString('hex');
      const passwordHash = envPass
        ? crypto.scryptSync(envPass, salt, 64).toString('hex')
        : null;
      const cfg: AuthConfig = { passwordHash, salt, sessionSecret };
      this.setRaw('auth_config', JSON.stringify(cfg));
    } else if (envPass) {
      // Allow overriding password via env variable when deploying to VPS
      const cfg: AuthConfig = JSON.parse(authRaw);
      cfg.passwordHash = crypto
        .scryptSync(envPass, cfg.salt, 64)
        .toString('hex');
      this.setRaw('auth_config', JSON.stringify(cfg));
    }
  }

  private getRaw(key: string): string | null {
    const stmt = this.db.prepare('SELECT value FROM kv_store WHERE key = ?');
    const row = stmt.get(key) as { value: string } | undefined;
    return row ? row.value : null;
  }

  private setRaw(key: string, value: string) {
    const stmt = this.db.prepare(`
      INSERT INTO kv_store (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = excluded.updated_at
    `);
    stmt.run(key, value, new Date().toISOString());
  }

  public getState(): unknown {
    const raw = this.getRaw('binder_state');
    return raw ? JSON.parse(raw) : createInitialSeed(this.publicDir);
  }

  public saveState(state: Record<string, unknown>) {
    const next = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    this.setRaw('binder_state', JSON.stringify(next));
    return next;
  }

  public resetToSeed() {
    const seed = createInitialSeed(this.publicDir);
    this.setRaw('binder_state', JSON.stringify(seed));
    return seed;
  }

  public getAuthConfig(): AuthConfig {
    const raw = this.getRaw('auth_config');
    return JSON.parse(raw!) as AuthConfig;
  }

  public setPassword(newPassword: string | null) {
    const cfg = this.getAuthConfig();
    if (!newPassword || !newPassword.trim()) {
      cfg.passwordHash = null;
    } else {
      cfg.passwordHash = crypto
        .scryptSync(newPassword.trim(), cfg.salt, 64)
        .toString('hex');
    }
    cfg.sessionSecret = crypto.randomBytes(32).toString('hex');
    this.setRaw('auth_config', JSON.stringify(cfg));
    return cfg;
  }

  public verifyPassword(password: string): boolean {
    const cfg = this.getAuthConfig();
    if (!cfg.passwordHash) return true;
    const candidate = crypto.scryptSync(password, cfg.salt, 64);
    const expected = Buffer.from(cfg.passwordHash, 'hex');
    if (candidate.length !== expected.length) return false;
    return crypto.timingSafeEqual(candidate, expected);
  }

  public createSessionToken(): string {
    const cfg = this.getAuthConfig();
    const payload = `${Date.now()}.${crypto.randomBytes(12).toString('hex')}`;
    const sig = crypto
      .createHmac('sha256', cfg.sessionSecret)
      .update(payload)
      .digest('hex');
    return `${payload}.${sig}`;
  }

  public verifySessionToken(token: string | undefined): boolean {
    const cfg = this.getAuthConfig();
    if (!cfg.passwordHash) return true;
    if (!token) return false;
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = `${parts[0]}.${parts[1]}`;
    const expectedSig = crypto
      .createHmac('sha256', cfg.sessionSecret)
      .update(payload)
      .digest('hex');
    const actualBuf = Buffer.from(parts[2], 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  }
}
