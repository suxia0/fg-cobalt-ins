import express from 'express';
import cors from 'cors';
import config from './config.js';
import parseRouter from './routes/parse.js';
import infoRouter from './routes/info.js';
import errorHandler from './middleware/error-handler.js';
import { setupRateLimit } from './middleware/rate-limit.js';

const app = express();

// Middleware
app.use(cors({
  origin: config.corsOrigin,
  methods: ['GET', 'POST'],
  credentials: true,
}));

app.use(express.json({ limit: '1kb' }));

// Rate Limiting
const limiter = await setupRateLimit();
app.use(limiter);

// Routes
app.use('/parse', parseRouter);
app.use('/info', infoRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use(errorHandler);

// Start server
app.listen(config.port, config.listenAddress, () => {
  console.log(`\n🎬 Instagram Parser API`);
  console.log(`📋 Running at ${config.apiUrl}`);
  console.log(`🔗 Listening on ${config.listenAddress}:${config.port}\n`);
});
