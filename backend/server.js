const http = require("http");
const app = require("./app");
const socketio = require("socket.io");
const socketHandler = require("./sockets");
const db = require("./db");

// Database Connection Check
db.query("SELECT 1")
  .then(() => console.log("✅ Database connected"))
  .catch((err) => {
    console.error("❌ Database connection failed:", err);
    process.exit(1);
  });

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

// Socket.io Setup
const io = socketio(server, {
  cors: {
    origin: "http://localhost:5174", // Vite frontend
    methods: ["GET", "POST"],
  },
});
socketHandler(io);

// Start Server
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// Error Handling
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(() => process.exit(1));
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  server.close(() => process.exit(1));
});
