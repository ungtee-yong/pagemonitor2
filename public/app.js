const postsContainer = document.getElementById('posts');
const statusEl = document.getElementById('status');
const refreshBtn = document.getElementById('refreshBtn');
const commentTemplate = document.getElementById('comment-template');

refreshBtn.addEventListener('click', () => loadPosts(true));

loadPosts();

async function loadPosts(showToast = false) {
  setStatus('กำลังโหลดโพสต์ล่าสุด...');
  try {
    const response = await fetch('/api/posts?limit=10');
    const payload = await response.json();
    if (!response.ok) throw payload;
    const { posts } = payload;
    renderPosts(posts || []);
    setStatus(showToast ? 'อัปเดตโพสต์ล่าสุดแล้ว' : '');
  } catch (error) {
    const message = error?.message || 'โหลดข้อมูลไม่สำเร็จ กรุณาตรวจสอบ token';
    setStatus(message, true);
  }
}

function renderPosts(posts) {
  if (!posts.length) {
    postsContainer.innerHTML = '<p class="empty">ยังไม่มีโพสต์ที่มีคอมเมนต์</p>';
    return;
  }

  postsContainer.innerHTML = '';
  posts.forEach((post) => {
    const postEl = document.createElement('article');
    postEl.className = 'post-card';

    const formattedDate = formatDate(post.createdTime);
    postEl.innerHTML = `
      <header>
        <div>
          <p class="timestamp">โพสต์เมื่อ ${formattedDate}</p>
          <p class="message">${sanitize(post.message) || '(ไม่มีคำอธิบาย)'}</p>
        </div>
        <a href="${post.permalink}" target="_blank" rel="noopener" class="permalink">เปิดใน Facebook</a>
      </header>
      ${
        post.image
          ? `<img src="${post.image}" alt="โพสต์" class="post-image" loading="lazy" />`
          : ''
      }
      <p class="description">${sanitize(post.description || '')}</p>
      <section class="comments" data-post-id="${post.id}">
        <button class="toggle-comments">ดูคอมเมนต์</button>
        <div class="comment-list" hidden></div>
      </section>
    `;

    const toggleBtn = postEl.querySelector('.toggle-comments');
    const commentList = postEl.querySelector('.comment-list');

    toggleBtn.addEventListener('click', async () => {
      const expanded = !commentList.hasAttribute('hidden');
      if (expanded) {
        commentList.setAttribute('hidden', '');
        toggleBtn.textContent = 'ดูคอมเมนต์';
        return;
      }

      toggleBtn.disabled = true;
      toggleBtn.textContent = 'กำลังโหลด...';
      await loadComments(post.id, commentList);
      toggleBtn.disabled = false;
      toggleBtn.textContent = 'ซ่อนคอมเมนต์';
      commentList.removeAttribute('hidden');
    });

    postsContainer.appendChild(postEl);
  });
}

async function loadComments(postId, container) {
  try {
    const response = await fetch(`/api/posts/${postId}/comments`);
    const payload = await response.json();
    if (!response.ok) throw payload;
    const { comments } = payload;
    renderComments(container, comments || []);
  } catch (error) {
    container.innerHTML = `<p class="error">โหลดคอมเมนต์ไม่สำเร็จ: ${
      error?.message || 'ไม่ทราบสาเหตุ'
    }</p>`;
  }
}

function renderComments(container, comments) {
  container.innerHTML = '';

  if (!comments.length) {
    container.innerHTML = '<p class="empty">ยังไม่มีคอมเมนต์ในโพสต์นี้</p>';
    return;
  }

  comments.forEach((comment) => {
    const template = commentTemplate.content.cloneNode(true);
    const commentEl = template.querySelector('.comment');
    commentEl.dataset.commentId = comment.id;

    template.querySelector('.avatar').src = comment.author?.avatar;
    template.querySelector('.author').textContent = comment.author?.name || 'ผู้ใช้ Facebook';
    template.querySelector('.timestamp').textContent = formatDate(comment.createdTime);
    template.querySelector('.message').textContent = comment.message;

    const replyForm = template.querySelector('.reply-form');
    replyForm.addEventListener('submit', (event) => handleReplySubmit(event, comment.id));

    container.appendChild(template);
  });
}

async function handleReplySubmit(event, commentId) {
  event.preventDefault();
  const form = event.target;
  const message = form.message.value.trim();

  if (!message) {
    form.message.focus();
    return;
  }

  form.classList.add('loading');

  try {
    const response = await fetch(`/api/comments/${commentId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    const payload = await response.json();
    if (!response.ok) throw payload;

    form.reset();
    setStatus('ตอบกลับคอมเมนต์แล้ว ✅');
  } catch (error) {
    setStatus(error?.message || 'ตอบกลับไม่สำเร็จ', true);
  } finally {
    form.classList.remove('loading');
  }
}

function sanitize(value = '') {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function setStatus(message, isError = false) {
  if (!message) {
    statusEl.textContent = '';
    statusEl.className = 'status';
    return;
  }

  statusEl.textContent = message;
  statusEl.className = `status ${isError ? 'error' : 'success'}`;
}
