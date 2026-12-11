let allPosts = [];

// 1. Load posts from posts/posts.json (updated automatically by Decap CMS)
fetch('posts/posts.json?v=' + Date.now())
  .then(res => res.json())
  .then(data => {
    // Sort newest first
    allPosts = (data.items || []).sort((a, b) => new Date(b.date) - new Date(a.date));
    renderPosts('All');
  })
  .catch(() => {
    document.getElementById('blog-feed').innerHTML =
      '<p>No posts found yet. Log in to the Admin Panel to publish your first article!</p>';
  });

function renderPosts(category) {
  const feed = document.getElementById('blog-feed');
  feed.innerHTML = '';

  const filtered = category === 'All'
    ? allPosts
    : allPosts.filter(p => p.category === category);

  if (filtered.length === 0) {
    feed.innerHTML = `<p>No posts in "${category}" yet.</p>`;
    return;
  }

  filtered.forEach(post => {
    const article = document.createElement('article');
    const formattedDate = new Date(post.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const imgHtml = post.image ? `<img src="${post.image}" alt="${post.title}" loading="lazy">` : '';

    article.innerHTML = `
      <div class="post-meta">
        <span class="badge">${post.category || 'Story'}</span>
        <span>${formattedDate}</span>
      </div>
      <h2>${post.title}</h2>
      ${imgHtml}
      <div class="post-body">${marked.parse(post.body || '')}</div>
    `;
    feed.appendChild(article);
  });
}

// 2. Category filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderPosts(btn.dataset.category);
  });
});

// 3. Redirect straight to /admin/ after password confirmation or login
if (window.netlifyIdentity) {
  window.netlifyIdentity.on('init', user => {
    if (!user) {
      window.netlifyIdentity.on('login', () => {
        document.location.href = '/admin/';
      });
    }
  });
}