const axios = require('axios');

class FacebookClient {
  constructor({ pageId, accessToken, apiVersion = 'v19.0' }) {
    if (!pageId) {
      throw new Error('Missing FACEBOOK_PAGE_ID.');
    }

    if (!accessToken) {
      throw new Error('Missing FACEBOOK_PAGE_ACCESS_TOKEN.');
    }

    this.pageId = pageId;
    this.accessToken = accessToken;
    this.client = axios.create({
      baseURL: `https://graph.facebook.com/${apiVersion}`,
      timeout: 10000,
    });
  }

  async getPagePosts(limit = 5) {
    const fields = [
      'id',
      'message',
      'created_time',
      'permalink_url',
      'full_picture',
      'attachments{media_type,media,url,description,title}',
    ].join(',');

    const { data } = await this.client.get(`/${this.pageId}/published_posts`, {
      params: {
        access_token: this.accessToken,
        fields,
        limit,
      },
    });

    return (data?.data || []).map((post) => ({
      id: post.id,
      message: post.message,
      createdTime: post.created_time,
      permalink: post.permalink_url,
      image:
        post.full_picture ||
        post.attachments?.data?.[0]?.media?.image?.src ||
        post.attachments?.data?.[0]?.media?.source ||
        null,
      description:
        post.attachments?.data?.[0]?.description || post.message || '',
      title: post.attachments?.data?.[0]?.title || '',
    }));
  }

  async getPostComments(postId) {
    const fields = [
      'id',
      'message',
      'created_time',
      'permalink_url',
      'from{id,name,picture{url}}',
    ].join(',');

    const { data } = await this.client.get(`/${postId}/comments`, {
      params: {
        access_token: this.accessToken,
        fields,
        order: 'reverse_chronological',
        filter: 'stream',
      },
    });

    return (data?.data || []).map((comment) => ({
      id: comment.id,
      message: comment.message,
      createdTime: comment.created_time,
      permalink: comment.permalink_url,
      author: {
        id: comment.from?.id,
        name: comment.from?.name || 'Unknown user',
        avatar:
          comment.from?.picture?.data?.url ||
          'https://static.xx.fbcdn.net/rsrc.php/yo/r/iRmz9lCMBD2.ico',
      },
    }));
  }

  async replyToComment(commentId, message) {
    if (!message) {
      throw new Error('Reply message is required.');
    }

    return this.client.post(
      `/${commentId}/comments`,
      {},
      {
        params: {
          access_token: this.accessToken,
          message,
        },
      },
    );
  }
}

module.exports = FacebookClient;
