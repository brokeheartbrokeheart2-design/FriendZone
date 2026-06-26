const express = require("express");
const app = express();

const http = require("http").createServer(app);
const io = require("socket.io")(http);
const fs = require("fs");

let users = [];
let onlineUsers = 0;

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
    res.json({
        success: true,
        message: "Login successful"
    });
} else {
    res.json({
        success: false,
        message: "Invalid login"
    });
}

});

io.on("connection", (socket) => {
console.log("User Connected");

onlineUsers++;
io.emit("online users", onlineUsers);

socket.on("chat message", (msg) => {
    io.emit("chat message", msg);
});

socket.on("disconnect", () => {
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

