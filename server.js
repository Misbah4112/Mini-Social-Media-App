const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const multer = require("multer");

const upload = multer({
    dest: "uploads/"
});


const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

function loadUsers() {
    if (!fs.existsSync("users.json")) {
        fs.writeFileSync("users.json", "[]");
    }
    return JSON.parse(fs.readFileSync("users.json", "utf8"));
}

function saveUsers(users) {
    fs.writeFileSync("users.json", JSON.stringify(users, null, 2));
}
function loadPosts() {
    if (!fs.existsSync("posts.json")) {
        fs.writeFileSync("posts.json", "[]");
    }
    return JSON.parse(fs.readFileSync("posts.json", "utf8"));
}

function savePosts(posts) {
    fs.writeFileSync("posts.json", JSON.stringify(posts, null, 2));
}

app.post("/signup", (req, res) => {
    const { username, password } = req.body;
    let users = loadUsers();

    if (users.find(u => u.username === username)) {
        return res.json({ message: "Username already exists" });
    }

    users.push({ username, password });
    saveUsers(users);

    console.log("New user:", username);
    res.json({ message: "Signup successful!" });
});

app.post("/login", (req, res) => {
    const { username, password } = req.body;
    let users = loadUsers();

    const user = users.find(u => u.username === username && u.password === password);

    if (!user) return res.json({ message: "Invalid username or password" });

    console.log("Login:", username);
    res.json({ message: `Welcome back, ${username}!` });
});
app.post("/create-post", upload.single("image"), (req, res) => {
    const { username, content } = req.body;
    let posts = loadPosts();

    const newPost = {
        id: posts.length + 1,
        username,
        content,
        image: req.file ? req.file.filename : null,
likes: [],
        comments: [],
        timestamp: Date.now()
    };

    posts.push(newPost);
    savePosts(posts);

    res.json({ message: "Post created!", post: newPost });
});

app.get("/posts", (req, res) => {
    const posts = loadPosts();
    res.json([...posts].reverse());
});


app.post("/like", (req, res) => {
    const { postId, username } = req.body;
    let posts = loadPosts();

    const post = posts.find(p => p.id == postId);
    if (!post) return res.json({ message: "Post not found" });
    if (!post.likes) post.likes = [];

    if (post.likes.includes(username)) {
        post.likes = post.likes.filter(u => u !== username);
    } else {
        post.likes.push(username);
    }

    savePosts(posts);

    res.json({ 
        message: "Success", 
        likes: post.likes.length,
        liked: post.likes.includes(username)
    });
});

app.post("/comment", (req, res) => {
    const { postId, username, text } = req.body;
    let posts = loadPosts();

    const post = posts.find(p => p.id == postId);
    if (!post) return res.json({ message: "Post not found" });

    post.comments.push({
        username,
        text,
        time: Date.now()
    });

    savePosts(posts);

    res.json({ message: "Comment added!", comments: post.comments });
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
