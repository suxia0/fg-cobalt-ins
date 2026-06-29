# 📸 Instagram Parser API

Lightweight API to parse Instagram post/reel metadata without downloading files. Pure metadata extraction - no content storage.

Based on Instagram parsing logic from [Cobalt](https://github.com/imputnet/cobalt) project.

## ✨ Features

- ✅ Parse Instagram posts, reels, carousels, and stories
- ✅ Extract comprehensive metadata (caption, author, stats, media info)
- ✅ Support for multiple fallback methods to maximize success rate
- ✅ Optional Instagram cookie support for better reliability
- ✅ Rate limiting (memory or Redis-based)
- ✅ CORS enabled
- ✅ Production-ready error handling
- ✅ Docker support
- ✅ Lightweight dependencies (~7 packages)

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.17
- npm or yarn

### Installation

```bash
git clone https://github.com/suxia0/fg-cobalt-ins.git
cd fg-cobalt-ins
npm install
```

### Configuration

```bash
cp .env.example .env
```

Edit `.env` to configure:

```env
NODE_ENV=production
PORT=3000
LISTEN_ADDRESS=0.0.0.0
API_URL=http://localhost:3000

# Optional: Instagram cookie for better success rate
INSTAGRAM_COOKIE=your_cookie_here

# Optional: Redis for distributed rate limiting
REDIS_URL=redis://localhost:6379
```

### Running

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

**With Docker:**
```bash
docker-compose up -d
```

## 💡 API Usage

### Get Service Info

```bash
GET /info
```

Response:
```json
{
  "name": "Instagram Parser API",
  "version": "1.0.0",
  "endpoints": { ... },
  "features": [ ... ]
}
```

### Parse Instagram URL

```bash
POST /parse
Content-Type: application/json

{
  "url": "https://www.instagram.com/p/ABC123/"
}
```

**Success Response (200):**

```json
{
  "status": "success",
  "data": {
    "postId": "ABC123",
    "type": "post",
    "caption": "Amazing sunset! 🌅",
    "mediaCount": 1,
    "media": [
      {
        "type": "photo",
        "url": "https://scontent.cdninstagram.com/...",
        "width": 1080,
        "height": 1350,
        "duration": null
      }
    ],
    "author": {
      "id": "12345",
      "username": "photographer",
      "name": "John Photographer",
      "profilePic": "https://...",
      "isVerified": true
    },
    "stats": {
      "likes": 15234,
      "comments": 342,
      "timestamp": 1704067200000
    },
    "isPrivate": false,
    "isSponsored": false,
    "url": "https://www.instagram.com/p/ABC123/"
  }
}
```

**Error Response (400/404):**

```json
{
  "status": "error",
  "code": "INVALID_INSTAGRAM_URL",
  "message": "Invalid Instagram URL. Supported formats: instagram.com/p/[ID]/ or instagram.com/reel/[ID]/"
}
```

## 📊 Supported Post Types

| Type | Format | Example |
|------|--------|----------|
| Post | `instagram.com/p/[ID]/` | https://www.instagram.com/p/ABC123/ |
| Reel | `instagram.com/reel/[ID]/` | https://www.instagram.com/reel/ABC123/ |
| Story | `instagram.com/stories/[USERNAME]/[ID]` | https://www.instagram.com/stories/user/12345 |
| Carousel | `instagram.com/p/[ID]/` | Multiple media items |

## 🔐 Security Notes

- Only parses **public content**
- No content is stored or cached
- Cookie support is optional and handled securely
- Rate limiting enabled by default
- CORS properly configured

## ⚙️ Rate Limiting

- Default: 100 requests per 15 minutes per IP
- Skipped endpoints: `/health`, `/info`
- Redis support for distributed deployments

## 📈 Response Data Structure

```typescript
interface ParseResponse {
  status: 'success' | 'error';
  data?: {
    postId: string;
    type: 'post' | 'reel' | 'story' | 'carousel';
    caption: string;
    mediaCount: number;
    media: MediaItem[];
    author: AuthorInfo;
    stats: EngagementStats;
    isPrivate: boolean;
    isSponsored: boolean;
    url: string;
  };
  error?: string;
  code?: string;
  message?: string;
}

interface MediaItem {
  type: 'photo' | 'video';
  url: string;
  width: number;
  height: number;
  duration?: number;
}

interface AuthorInfo {
  id: string;
  username: string;
  name: string;
  profilePic: string;
  isVerified?: boolean;
}

interface EngagementStats {
  likes: number;
  comments: number;
  timestamp: number;
}
```

## 🧪 Testing

```bash
npm test
```

## 📝 Supported Formats

- ✅ Single photos
- ✅ Single videos/reels
- ✅ Carousel (multiple media)
- ✅ Stories
- ✅ Sponsored posts
- ❌ Private accounts (detected and reported)
- ❌ Deleted posts

## 🚨 Error Codes

| Code | Status | Meaning |
|------|--------|----------|
| `MISSING_URL` | 400 | URL parameter not provided |
| `INVALID_INSTAGRAM_URL` | 400 | URL format not recognized |
| `INVALID_URL_TYPE` | 400 | URL must be a string |
| `URL_TOO_LONG` | 400 | URL exceeds 500 characters |
| `FETCH_FAILED` | 404 | Post not found or restricted |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `PARSE_FAILED` | 500 | Parsing error occurred |
| `INTERNAL_ERROR` | 500 | Server error |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - see LICENSE file for details

## ⚠️ Disclaimer

This API is for educational and legitimate purposes only. Users are responsible for complying with Instagram's Terms of Service. The developer assumes no liability for misuse.

## 🙏 Credits

Based on the Instagram parsing logic from [Cobalt](https://github.com/imputnet/cobalt) project.

## 📧 Support

For issues and questions, please open an issue on GitHub.
