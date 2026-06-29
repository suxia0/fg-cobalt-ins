/**
 * Extract and normalize post data from Instagram API response
 */
export function extractPostData(data, postId) {
  if (!data) {
    return {
      error: 'NO_DATA',
      status: 404,
      message: 'No data received from Instagram'
    };
  }

  try {
    // Determine post type and extract data
    let postData;
    
    if (data.gql_data) {
      postData = extractFromGQL(data.gql_data, postId);
    } else if (data.carousel_media) {
      postData = extractCarousel(data, postId);
    } else if (data.video_versions || data.image_versions2) {
      postData = extractSingleMedia(data, postId);
    } else {
      return {
        error: 'UNSUPPORTED_FORMAT',
        status: 400,
        message: 'Unsupported post format or content type'
      };
    }

    return postData;
  } catch (error) {
    console.error('Extract error:', error);
    return {
      error: 'EXTRACTION_FAILED',
      status: 500,
      message: 'Failed to extract post data',
      context: { details: error.message }
    };
  }
}

/**
 * Extract from GraphQL response
 */
function extractFromGQL(gqlData, postId) {
  const shortcodeMedia = gqlData?.shortcode_media || gqlData?.xdt_shortcode_media;
  
  if (!shortcodeMedia) {
    return { error: 'INVALID_GQL', status: 400, message: 'Invalid GraphQL response' };
  }

  return {
    postId,
    type: detectPostType(shortcodeMedia),
    caption: shortcodeMedia?.edge_media_to_caption?.edges?.[0]?.node?.text || '',
    media: extractMediaFromGQL(shortcodeMedia),
    author: extractAuthor(shortcodeMedia),
    stats: extractStats(shortcodeMedia),
    isPrivate: shortcodeMedia?.is_private_account || false,
    isSponsored: shortcodeMedia?.has_viewer_saved || false,
    url: `https://www.instagram.com/p/${postId}/`
  };
}

/**
 * Extract carousel data
 */
function extractCarousel(data, postId) {
  const carousel = data.carousel_media || [];
  const media = carousel.slice(0, 10).map((item, idx) => ({
    index: idx + 1,
    type: item.video_versions ? 'video' : 'photo',
    url: item.video_versions 
      ? item.video_versions[0]?.url 
      : item.image_versions2?.candidates[0]?.url,
    width: item.original_width,
    height: item.original_height,
    duration: item.video_duration || null
  }));

  return {
    postId,
    type: 'carousel',
    mediaCount: carousel.length,
    media,
    caption: data.caption_text || '',
    author: {
      id: data.user?.pk?.toString() || '',
      username: data.user?.username || '',
      name: data.user?.full_name || '',
      profilePic: data.user?.profile_pic_url || ''
    },
    stats: {
      likes: data.like_count || 0,
      comments: data.comment_count || 0,
      timestamp: data.taken_at * 1000 || Date.now()
    },
    isPrivate: false,
    isSponsored: data.is_paid_partnership || false,
    url: `https://www.instagram.com/p/${postId}/`
  };
}

/**
 * Extract single media (photo or video)
 */
function extractSingleMedia(data, postId) {
  const isVideo = !!data.video_versions;
  const media = [{
    type: isVideo ? 'video' : 'photo',
    url: isVideo 
      ? data.video_versions[0]?.url 
      : data.image_versions2?.candidates[0]?.url,
    width: data.original_width,
    height: data.original_height,
    duration: data.video_duration || null
  }];

  return {
    postId,
    type: isVideo ? 'reel' : 'post',
    mediaCount: 1,
    media,
    caption: data.caption_text || '',
    author: {
      id: data.user?.pk?.toString() || '',
      username: data.user?.username || '',
      name: data.user?.full_name || '',
      profilePic: data.user?.profile_pic_url || ''
    },
    stats: {
      likes: data.like_count || 0,
      comments: data.comment_count || 0,
      timestamp: data.taken_at * 1000 || Date.now()
    },
    isPrivate: false,
    isSponsored: data.is_paid_partnership || false,
    url: `https://www.instagram.com/p/${postId}/`
  };
}

/**
 * Extract media items from GQL response
 */
function extractMediaFromGQL(shortcodeMedia) {
  const media = [];
  
  // Handle carousel
  if (shortcodeMedia?.edge_sidecar_to_children?.edges) {
    shortcodeMedia.edge_sidecar_to_children.edges.forEach((edge, idx) => {
      const node = edge.node;
      media.push({
        index: idx + 1,
        type: node.is_video ? 'video' : 'photo',
        url: node.is_video ? node.video_url : node.display_url,
        width: node.dimensions?.width,
        height: node.dimensions?.height,
        duration: node.video_duration || null
      });
    });
  }
  // Handle single video
  else if (shortcodeMedia?.video_url) {
    media.push({
      type: 'video',
      url: shortcodeMedia.video_url,
      width: shortcodeMedia.dimensions?.width,
      height: shortcodeMedia.dimensions?.height,
      duration: shortcodeMedia.video_duration || null
    });
  }
  // Handle single photo
  else if (shortcodeMedia?.display_url) {
    media.push({
      type: 'photo',
      url: shortcodeMedia.display_url,
      width: shortcodeMedia.dimensions?.width,
      height: shortcodeMedia.dimensions?.height
    });
  }

  return media;
}

/**
 * Extract author information
 */
function extractAuthor(shortcodeMedia) {
  const owner = shortcodeMedia?.owner;
  return {
    id: owner?.id || '',
    username: owner?.username || '',
    name: owner?.full_name || '',
    profilePic: owner?.profile_pic_url || '',
    isVerified: owner?.is_verified || false
  };
}

/**
 * Extract engagement stats
 */
function extractStats(shortcodeMedia) {
  return {
    likes: shortcodeMedia?.edge_liked_by?.count || 0,
    comments: shortcodeMedia?.edge_media_to_comment?.count || 0,
    timestamp: new Date(shortcodeMedia?.taken_at_timestamp * 1000).getTime() || Date.now()
  };
}

/**
 * Detect post type
 */
function detectPostType(shortcodeMedia) {
  if (shortcodeMedia?.edge_sidecar_to_children) {
    return 'carousel';
  } else if (shortcodeMedia?.is_video) {
    return 'reel';
  }
  return 'post';
}
