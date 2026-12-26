import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { config } from './env.js';

// Data folder for the built-in demo database (kept between restarts).
const DEMO_DB_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../.demo-db');

let embedded = null;

async function startEmbeddedMongo() {
  // Loaded only in demo mode, so production installs don't need it.
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  fs.mkdirSync(DEMO_DB_PATH, { recursive: true });
  embedded = await MongoMemoryServer.create({
    instance: { dbPath: DEMO_DB_PATH, storageEngine: 'wiredTiger', dbName: 'noor-stories' },
  });
  console.log(`Demo database running (data saved in ${DEMO_DB_PATH})`);
  return embedded.getUri('noor-stories');
}

// Some home routers refuse the SRV lookups that mongodb+srv:// needs (querySrv ECONNREFUSED).
// If that happens, switch Node's DNS to public resolvers. Hosts like Render never hit this.
async function ensureSrvDns(uri) {
  if (!uri.startsWith('mongodb+srv://')) return;
  const host = new URL(uri).hostname;
  try {
    await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
  } catch {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    console.log('System DNS refused the MongoDB lookup; using public DNS (8.8.8.8, 1.1.1.1)');
  }
}

export async function connectDB() {
  const uri = config.mongoUri === 'embedded' ? await startEmbeddedMongo() : config.mongoUri;
  await ensureSrvDns(uri);
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (embedded) await embedded.stop({ doCleanup: false });
}
