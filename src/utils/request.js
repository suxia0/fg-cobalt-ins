import { fetch } from 'undici';
import { buildCookieHeader } from '../services/cookie-manager.js';

const genericUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36';

const commonHeaders = {
  'user-agent': genericUserAgent,
  'sec-gpc': '1',
  'sec-fetch-site': 'same-origin',
  'x-ig-app-id': '936619743392459'
};

const mobileHeaders = {
  'x-ig-app-locale': 'en_US',
  'x-ig-device-locale': 'en_US',
  'x-ig-mapped-locale': 'en_US',
  'user-agent': 'Instagram 275.0.0.27.98 Android (33/13; 280dpi; 720x1423; Xiaomi; Redmi 7; onclite; qcom; en_US; 458229237)',
  'accept-language': 'en-US',
  'x-fb-http-engine': 'Liger',
  'x-fb-client-ip': 'True',
  'x-fb-server-cluster': 'True',
  'content-length': '0',
};

const embedHeaders = {
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
  'Accept-Language': 'en-GB,en;q=0.9',
  'Cache-Control': 'max-age=0',
  'Dnt': '1',
  'Priority': 'u=0, i',
  'Sec-Ch-Ua': 'Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': 'macOS',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Sec-Fetch-User': '?1',
  'Upgrade-Insecure-Requests': '1',
  'User-Agent': genericUserAgent,
};

/**
 * Get media ID from Instagram
 */
export async function getMediaId(postId, cookie = null) {
  try {
    const oembedURL = new URL('https://i.instagram.com/api/v1/oembed/');
    oembedURL.searchParams.set('url', `https://www.instagram.com/p/${postId}/`);

    const response = await fetch(oembedURL.toString(), {
      headers: {
        ...mobileHeaders,
        ...(cookie && { cookie })
      }
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data?.media_id;
  } catch (error) {
    console.error('getMediaId error:', error);
    return null;
  }
}

/**
 * Request mobile API
 */
export async function requestMobileApi(mediaId, cookie = null) {
  try {
    const response = await fetch(`https://i.instagram.com/api/v1/media/${mediaId}/info/`, {
      headers: {
        ...mobileHeaders,
        ...(cookie && { cookie })
      }
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data?.items?.[0];
  } catch (error) {
    console.error('requestMobileApi error:', error);
    return null;
  }
}

/**
 * Request HTML embed
 */
export async function requestHTML(postId, cookie = null) {
  try {
    const response = await fetch(`https://www.instagram.com/p/${postId}/embed/captioned/`, {
      headers: {
        ...embedHeaders,
        ...(cookie && { cookie })
      }
    });

    if (!response.ok) return null;
    const html = await response.text();
    
    const match = html.match(/"init",\[\],\[(.*?)\]\],/);
    if (!match) return null;
    
    const embedData = JSON.parse(match[1]);
    if (!embedData?.contextJSON) return null;
    
    return JSON.parse(embedData.contextJSON);
  } catch (error) {
    console.error('requestHTML error:', error);
    return null;
  }
}

/**
 * Request GraphQL API
 */
export async function requestGQL(postId, cookie = null) {
  try {
    const html = await fetch(`https://www.instagram.com/p/${postId}/`, {
      headers: {
        ...embedHeaders,
        ...(cookie && { cookie })
      }
    }).then(r => r.text());

    // Extract necessary tokens from HTML
    const csrf = extractCSRFToken(html);
    const lsd = extractLSD(html);

    if (!csrf || !lsd) return null;

    const response = await fetch('https://www.instagram.com/graphql/query', {
      method: 'POST',
      headers: {
        ...embedHeaders,
        'content-type': 'application/x-www-form-urlencoded',
        'x-csrftoken': csrf,
        'x-fb-lsd': lsd,
        ...(cookie && { cookie })
      },
      body: new URLSearchParams({
        __d: 'www',
        __a: '1',
        __s: '::random',
        __user: '0',
        __comet_req: '7',
        av: '0',
        dpr: '2',
        lsd,
        jazoest: Math.floor(Math.random() * 10000),
        variables: JSON.stringify({
          shortcode: postId,
          fetch_tagged_user_count: null,
          hoisted_comment_id: null,
          hoisted_reply_id: null
        }),
        server_timestamps: true,
        doc_id: '8845758582119845',
        fb_api_caller_class: 'RelayModern',
        fb_api_req_friendly_name: 'PolarisPostActionLoadPostQueryQuery'
      }).toString()
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data?.data;
  } catch (error) {
    console.error('requestGQL error:', error);
    return null;
  }
}

/**
 * Extract CSRF token from HTML
 */
function extractCSRFToken(html) {
  const match = html.match(/"csrf_token":"([^"]+)"/);
  return match ? match[1] : null;
}

/**
 * Extract LSD token from HTML
 */
function extractLSD(html) {
  const match = html.match(/\["LSD",.*?,({.*?}),\d+\]/);
  if (!match) return null;
  
  try {
    const obj = JSON.parse(match[1]);
    return obj?.token;
  } catch {
    return null;
  }
}
