const starterPosts = [
  {
    id: 1,
    title: "What game are you playing this weekend?",
    body: "I am looking for something fun to play with friends. Drop your suggestions below! 🎮",
    category: "General",
    author: "PixelRider",
    avatar: "🕹️",
    time: "2 hours ago",
    likes: 12,
    liked: false,
    comments: [{ author: "Nova", text: "Try Rocket League with your squad!" }]
  },
  {
    id: 2,
    title: "Beginner tip: communicate with your team",
    body: "A little teamwork can make a big difference. Share useful callouts, stay positive and support your teammates.",
    category: "攻略 & Tips",
    author: "Nova",
    avatar: "🚀",
    time: "5 hours ago",
    likes: 8,
    liked: false,
    comments: []
  },
  {
    id: 3,
    title: "Looking for teammates",
    body: "Anyone up for casual co-op games this week? Beginners are welcome. Let's have fun and learn together.",
    category: "Looking for Team",
    author: "ShadowFox",
    avatar: "🦊",
    time: "Yesterday",
    likes: 5,
    liked: false,
    comments: []
  }
];

let posts = JSON.parse(localStorage.getItem("gamehubPosts") || "null") || starterPosts;
let activeFilter = "All";
let myName = "You";

const container = document.getElementById("postsContainer");
const searchInput = document.getElementById("searchInput");
const postForm = document.getElementById("postForm");
const toast = document.getElementById("toast");

function save() {
  localStorage.setItem("gamehubPosts", JSON.stringify(posts));
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function renderPosts() {
  const term = searchInput.value.toLowerCase().trim();

  const visible = posts.filter(p =>
    (activeFilter === "All" || p.category === activeFilter) &&
    (
      p.title.toLowerCase().includes(term) ||
      p.body.toLowerCase().includes(term) ||
      p.author.toLowerCase().includes(term)
    )
  );

  container.innerHTML = visible.map(p => `
    <article class="post-card">
      <div class="post-top">
        <div class="mini-avatar">${escapeHTML(p.avatar)}</div>
        <div>
          <div class="post-author">${escapeHTML(p.author)}</div>
          <div class="post-time">${escapeHTML(p.time)}</div>
        </div>
        <span class="tag">${escapeHTML(p.category)}</span>
      </div>

      <h3>${escapeHTML(p.title)}</h3>
      <p>${escapeHTML(p.body)}</p>

      <div class="post-actions">
        <button class="action ${p.liked ? 'liked' : ''}"
          data-action="like" data-id="${p.id}">
          ${p.liked ? '♥' : '♡'} ${p.likes} Like
        </button>

        <button class="action"
          data-action="comment" data-id="${p.id}">
          ▤ ${p.comments.length} Comments
        </button>

        ${p.author === "You" ?
          `<button class="action" data-action="delete" data-id="${p.id}">
            🗑 Delete
          </button>` : ""}
      </div>

      <div class="comments hidden" id="comments-${p.id}">
        ${p.comments.map(c => `
          <div class="comment">
            <b>${escapeHTML(c.author)}:</b> ${escapeHTML(c.text)}
          </div>
        `).join("")}

        <form class="comment-form" data-id="${p.id}">
          <input name="comment" maxlength="180"
            placeholder="Write a comment..." required>
          <button>Send</button>
        </form>
      </div>
    </article>
  `).join("");

  document.getElementById("emptyMessage")
    .classList.toggle("hidden", visible.length !== 0);

  document.getElementById("postCount").textContent = posts.length;
}

postForm.addEventListener("submit", e => {
  e.preventDefault();

  const title = document.getElementById("postTitle").value.trim();
  const body = document.getElementById("postBody").value.trim();

  if (!title || !body) return;

  posts.unshift({
    id: Date.now(),
    title,
    body,
    category: document.getElementById("postCategory").value,
    author: "You",
    avatar: "🎮",
    time: "Just now",
    likes: 0,
    liked: false,
    comments: []
  });

  save();
  postForm.reset();
  activeFilter = "All";

  document.querySelectorAll(".filter").forEach(b =>
    b.classList.toggle("active", b.dataset.filter === "All")
  );

  renderPosts();
  notify("Your post is now live!");
});

document.getElementById("filters").addEventListener("click", e => {
  if (!e.target.matches(".filter")) return;

  activeFilter = e.target.dataset.filter;

  document.querySelectorAll(".filter").forEach(b =>
    b.classList.toggle("active", b === e.target)
  );

  renderPosts();
});

searchInput.addEventListener("input", renderPosts);

container.addEventListener("click", e => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const post = posts.find(p => p.id === Number(btn.dataset.id));
  if (!post) return;

  if (btn.dataset.action === "like") {
    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;
    save();
    renderPosts();
  }

  if (btn.dataset.action === "comment") {
    document.getElementById("comments-" + post.id)
      .classList.toggle("hidden");
  }

  if (btn.dataset.action === "delete" && post.author === "You") {
    if (confirm("Delete your post?")) {
      posts = posts.filter(p => p.id !== post.id);
      save();
      renderPosts();
      notify("Post deleted.");
    }
  }
});

container.addEventListener("submit", e => {
  if (!e.target.matches(".comment-form")) return;

  e.preventDefault();

  const post = posts.find(p => p.id === Number(e.target.dataset.id));
  const input = e.target.elements.comment;

  if (post && input.value.trim()) {
    post.comments.push({
      author: "You",
      text: input.value.trim()
    });

    save();
    renderPosts();

    document.getElementById("comments-" + post.id)
      .classList.remove("hidden");
  }
});

const modal = document.getElementById("activityModal");

document.getElementById("profileBtn").addEventListener("click", () => {
  const mine = posts.filter(p => p.author === "You");

  document.getElementById("activitySummary").textContent =
    `You have created ${mine.length} post(s). Your activity is saved in this browser.`;

  document.getElementById("myPosts").innerHTML = mine.length
    ? mine.map(p => `
        <div class="activity-item">
          <b>${escapeHTML(p.title)}</b>
          <small>${p.likes} likes · ${p.comments.length} comments</small>
        </div>
      `).join("")
    : "<p>You haven't created any posts yet. Share something with the community!</p>";

  modal.classList.remove("hidden");
});

document.getElementById("closeModal").addEventListener("click", () =>
  modal.classList.add("hidden")
);

modal.addEventListener("click", e => {
  if (e.target === modal) modal.classList.add("hidden");
});

renderPosts();