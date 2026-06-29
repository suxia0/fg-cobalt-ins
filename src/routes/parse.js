import express from 'express';
import { parseInstagramUrl } from '../services/instagram.js';

const router = express.Router();

/**
 * POST /parse
 * Parse Instagram post/reel metadata
 * 
 * Body:
 * {
 *   "url": "https://www.instagram.com/p/ABC123/"
 * }
 * 
 * Response:
 * {
 *   "status": "success",
 *   "data": {
 *     "postId": "ABC123",
 *     "type": "post|reel|story|carousel",
 *     "caption": "Post caption...",
 *     "mediaCount": 1,
 *     "media": [
 *       {
 *         "type": "photo|video",
 *         "url": "https://...",
 *         "width": 1080,
 *         "height": 1080,
 *         "duration": null
 *       }
 *     ],
 *     "author": {
 *       "id": "user_id",
 *       "username": "username",
 *       "name": "Display Name",
 *       "profilePic": "https://..."
 *     },
 *     "stats": {
 *       "likes": 12345,
 *       "comments": 234,
 *       "timestamp": 1704067200000
 *     },
 *     "isPrivate": false,
 *     "isSponsored": false
 *   }
 * }
 */
router.post('/', async (req, res, next) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        status: 'error',
        code: 'MISSING_URL',
        message: 'URL parameter is required'
      });
    }

    if (typeof url !== 'string') {
      return res.status(400).json({
        status: 'error',
        code: 'INVALID_URL_TYPE',
        message: 'URL must be a string'
      });
    }

    if (url.length > 500) {
      return res.status(400).json({
        status: 'error',
        code: 'URL_TOO_LONG',
        message: 'URL exceeds maximum length of 500 characters'
      });
    }

    const result = await parseInstagramUrl(url);
    
    if (result.error) {
      return res.status(result.status || 400).json({
        status: 'error',
        code: result.error,
        message: result.message,
        context: result.context
      });
    }

    res.json({
      status: 'success',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /parse/info
 * Get supported media types and limits
 */
router.get('/info', (req, res) => {
  res.json({
    supported: {
      types: ['post', 'reel', 'story', 'carousel'],
      maxCarouselItems: 10
    },
    features: {
      metadata: true,
      download: false,
      cookie_support: true
    }
  });
});

export default router;
