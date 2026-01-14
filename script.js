console.log("script.js loaded!");

function signup() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    fetch("http://localhost:3000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("responseText").innerText = data.message;
        console.log("Signup response:", data);
    });
}

function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("responseText").innerText = data.message;
        console.log("Login response:", data);

        if (data.message.includes("Welcome")) {
            localStorage.setItem("user", username);
            window.location.href = "feed.html";
        }
    });
}


if (window.location.pathname.includes("feed.html")) {
    const user = localStorage.getItem("user");
    document.getElementById("loggedUser").innerText = user;
    loadPosts();
}

function createPost() {
    const user = localStorage.getItem("user");
    const content = document.getElementById("postContent").value;
    const image = document.getElementById("postImage").files[0];

    const formData = new FormData();
    formData.append("username", user);
    formData.append("content", content);
    if (image) formData.append("image", image);

    fetch("http://localhost:3000/create-post", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(() => {
        loadPosts();
    });
}

function loadPosts() {
    fetch("http://localhost:3000/posts")
        .then(res => res.json())
        .then(posts => {
            const feed = document.getElementById("feed");
            feed.innerHTML = "";

            posts.forEach(p => {
                feed.innerHTML += `
                    <div class="post">
                        <h4>${p.username}</h4>
                        <p>${p.content}</p>

                        ${p.image ? `<img src="uploads/${p.image}" width="200">` : ""}

                        <p>Likes: ${p.likes}</p>
                        <button onclick="likePost(${p.id})">Like</button>

                        <br><br>

                        <input id="comment-${p.id}" placeholder="Comment...">
                        <button onclick="commentPost(${p.id})">Comment</button>

                        <div>
                            ${p.comments.map(c => `<p><b>${c.username}:</b> ${c.text}</p>`).join("")}
                        </div>
                    </div>
                    <hr>
                `;
            });
        });
}

function likePost(id) {
    const user = localStorage.getItem("user");

    fetch("http://localhost:3000/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: id, username: user })
    }).then(() => loadPosts());
}

function commentPost(id) {
    const user = localStorage.getItem("user");
    const text = document.getElementById(`comment-${id}`).value;

    fetch("http://localhost:3000/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: id, username: user, text })
    }).then(() => loadPosts());
}
