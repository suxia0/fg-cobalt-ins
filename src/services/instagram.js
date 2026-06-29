import { requestHTML, requestGQL, requestMobileApi, getMediaId } from '../utils/request.js';
import { extractPostData } from '../utils/parser.js';
import { getCookie } from './cookie-manager.js';
import config from '../config.js';

/**
 * Parse Instagram URL and extract metadata
 */
export async function parseInstagramUrl(urlString) {
  try {
    // Extract post ID from URL
    const postId = extractPostId(urlString);
    
    if (!postId) {
      return {
        error: 'INVALID_INSTAGRAM_URL',
        status: 400,
        message: 'Invalid Instagram URL. Supported formats: instagram.com/p/[ID]/ or instagram.com/reel/[ID]/'
      };
    }

    // Try to fetch data
    const data = await fetchPostData(postId);
    
    if (data.error) {
      return data;
    }

    // Extract and normalize metadata
    const parsed = extractPostData(data, postId);
    
    return parsed;
  } catch (error) {
    console.error('Parse error:', error);
    return {
      error: 'PARSE_FAILED',
      status: 500,
      message: 'Failed to parse Instagram URL',
      context: {
        details: error.message
      }
    };
  }
}

/**
 * Extract post ID from Instagram URL
 */
function extractPostId(url) {
  try {
    const patterns = [
      /instagram\.com\/p\/([A-Za-z0-9_-]+)\//,
      /instagram\.com\/reel\/([A-Za-z0-9_-]+)\//,
      /instagram\.com\/(?:p|reel)\/([A-Za-z0-9_-]+)/,
      /instagram\.com\/share\/([A-Za-z0-9_-]+)\//,
      /insta\.gram\.com\/p\/([A-Za-z0-9_-]+)\//,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Fetch post data using multiple fallback methods
 */
async function fetchPostData(postId) {
  const cookie = getCookie();
  const errors = [];

  try {
    // Method 1: Try to get media_id first
    let mediaId = null;
    
    try {
      mediaId = await getMediaId(postId);
      
      if (mediaId) {
        // Try mobile API with media_id
        const data = await requestMobileApi(mediaId);
        if (data) return data;
      }
    } catch (err) {
      errors.push(`Media ID fetch: ${err.message}`);
    }

    // Method 2: HTML embed endpoint
    try {
      const data = await requestHTML(postId, cookie);
      if (data) return data;
    } catch (err) {
      errors.push(`HTML embed: ${err.message}`);
    }

    // Method 3: GraphQL API
    try {
      const data = await requestGQL(postId, cookie);
      if (data) return data;
    } catch (err) {
      errors.push(`GraphQL: ${err.message}`);
    }

    return {
      error: 'FETCH_FAILED',
      status: 404,
      message: 'Could not fetch Instagram post data. Post may be private, deleted, or restricted.',
      context: {
        postId,
        attempts: errors.length,
        details: errors.join('; ')
      }
    };
  } catch (error) {
    return {
      error: 'FETCH_ERROR',
      status: 500,
      message: 'Error fetching post data',
      context: {
        details: error.message
      }
    };
  }
}

/**
 * Parse story URL
 */
export function parseStoryUrl(url) {
  const pattern = /instagram\.com\/stories\/([a-zA-Z0-9._]+)\/([0-9]+)/;
  const match = url.match(pattern);
  
  if (match) {
    return {
      type: 'story',
      username: match[1],
      storyId: match[2]
    };
  }
  
  return null;
}
