const express = require("express");
const app = express();

const http = require("http").createServer(app);
const io = require("socket.io")(http);
const fs = require("fs");

let users = [];
let onlineUsers = 0;
let onlineMembers = [];
let totalMessages = 0;
let messages = [];

if (fs.existsSync("messages.json")) {
try {
messages = JSON.parse(
fs.readFileSync("messages.json")
);

totalMessages = messages.length;
} catch {
messages = [];
}
}
if (fs.existsSync("users.json")) {
try {
users = JSON.parse(fs.readFileSync("users.json"));
} catch {
users = [];
}
}

app.use(express.static("public"));
app.use(express.json());

app.post("/register", (req, res) => {
const { username, password } = req.body;

users.push({ username, password });

fs.writeFileSync(
    "users.json",
    JSON.stringify(users, null, 2)
);

res.json({
    success: true,
    message: "Account created"
});

});

app.post("/login", (req, res) => {
const { username, password } = req.body;

const user = users.find(
    u => u.username === username &&
    u.password === password
);

if (user) {

let role = "Member";

if (username === "Pagal😎😎") {
role = "Owner";
} else if (username === "SuperAdmin") {
role = "Admin";
}

res.json({
success: true,
message: "Login successful",
role: role
});


} else {
    res.json({
        success: false,
        message: "Invalid login"
    });
}

});
app.get("/messages", (req, res) => {
res.json(messages);
});
io.on("connection", (socket) => {
console.log("User Connected");

onlineUsers++;
io.emit("online users", onlineUsers);

socket.on("chat message", (msg) => {
socket.on("announcement", (text) => {
    io.emit("announcement", text);
});

messages.push(msg);

fs.writeFileSync(
"messages.json",
JSON.stringify(messages, null, 2)
);

io.emit("chat message", msg);
io.emit("message count", totalMessages);

});
socket.on("announcement", (msg) => {

io.emit(
"chat message",
"📢📢 OWNER ANNOUNCEMENT 📢📢\n" + msg
);

});
socket.on("set username", (name) => {
socket.username = name;

if (!onlineMembers.includes(name)) {
    onlineMembers.push(name);
}

io.emit("online members", onlineMembers);

});
socket.on("user joined", (name) => {
io.emit("chat message", "🎉 " + name + " joined the chat");
});
socket.on("disconnect", () => {
if (socket.username) {

io.emit(
"chat message",
"👋 " + socket.username + " left the chat"
);

onlineMembers = onlineMembers.filter(
member => member !== socket.username
);

io.emit("online members", onlineMembers);

}
onlineUsers--;

if (onlineUsers < 0) {
    onlineUsers = 0;
}

io.emit("online users", onlineUsers);

});

});
http.listen(3000, () => {
console.log("Server running on port 3000");
});

