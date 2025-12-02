const path = require('path');
const express = require('express');
const morgan = require('morgan');
const dotenv = require('dotenv');
const FacebookClient = require('./facebookClient');

dotenv.config();

const PORT = process.env.PORT || 3000;

let facebookClient;
try {
  facebookClient = new FacebookClient({
    pageId: process.env.FACEBOOK_PAGE_ID,
    accessToken: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
    apiVersion: process.env.FACEBOOK_GRAPH_VERSION || 'v19.0',
  });
} catch (error) {
  console.error(`Facebook client initialization failed: ${error.message}`);
  process.exit(1);
}

const app = express();

app.use(morgan('tiny'));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/posts', async (req, res) => {
  const limit = Number(req.query.limit) || 5;
  try {
    const posts = await facebookClient.getPagePosts(limit);
    res.json({ posts });
  } catch (error) {
    sendGraphError(res, error);
  }
});

app.get('/api/posts/:postId/comments', async (req, res) => {
  try {
    const comments = await facebookClient.getPostComments(req.params.postId);
    res.json({ comments });
  } catch (error) {
    sendGraphError(res, error);
  }
});

app.post('/api/comments/:commentId/replies', async (req, res) => {
  const { message } = req.body || {};
  try {
    await facebookClient.replyToComment(req.params.commentId, message);
    res.status(201).json({ success: true });
  } catch (error) {
    sendGraphError(res, error);
  }
});

// Fallback to index.html for unmatched routes (SPA-style)
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.use((err, _req, res, _next) => {
  sendGraphError(res, err);
});

function sendGraphError(res, error) {
  const graphError = error?.response?.data?.error;
  const status = graphError?.code === 4 ? 429 : error?.response?.status || 500;
  const message =
    graphError?.message ||
    error?.message ||
    'Unexpected error while talking to Facebook';

  if (status >= 500) {
    console.error('Facebook API error:', graphError || error);
  }

  res.status(status).json({
    success: false,
    message,
    details: graphError?.error_subcode,
  });
}

app.listen(PORT, () => {
  console.log(`Facebook Page monitor listening on http://localhost:${PORT}`);
});
