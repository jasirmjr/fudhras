import { config } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureAdmin } from './utils/ensureAdmin.js';
import app from './app.js';

connectDB()
  .then(ensureAdmin)
  .then(() => {
    app.listen(config.port, () => {
      console.log(`API running on http://localhost:${config.port}`);
      if (config.demoPayments) console.log('PAYMENT_MODE=demo: payments are SIMULATED (no real money).');
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });

// Shut the database down cleanly (important for the built-in demo database).
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await disconnectDB().catch(() => {});
    process.exit(0);
  });
}
