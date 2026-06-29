import express from 'express';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    name: 'Instagram Parser API',
    version: '1.0.0',
    description: 'Parse Instagram post/reel metadata without downloading files',
    endpoints: {
      parse: {
        path: 'POST /parse',
        description: 'Parse Instagram URL and extract metadata',
        body: {
          url: 'string (required)'
        }
      }
    },
    features: [
      'Extract post metadata (caption, author, stats)',
      'Support for posts, reels, and carousels',
      'Media information (type, URL, dimensions)',
      'Author information',
      'Engagement statistics',
      'Private content detection'
    ],
    rateLimiting: {
      enabled: true,
      windowMs: 900000,
      maxRequests: 100
    }
  });
});

export default router;
