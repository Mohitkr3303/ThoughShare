import { createServer } from "http";
import { Server } from "socket.io";

const server = createServer();

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Store connected users
const onlineUsers = new Map<string, string>();

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  // Register user
  socket.on("register-user", (userId: string) => {
    onlineUsers.set(userId, socket.id);

    console.log("Online users:", onlineUsers);
  });

  // Send message
  socket.on("private-message", ({ senderId, receiverId, message }) => {
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("receive-message", {
        senderId,
        receiverId,
        message,
        createdAt: new Date(),
      });
    }
  });

  // Disconnect
  socket.on("disconnect", () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
      }
    }

    console.log("User disconnected:", socket.id);
  });
});

server.listen(8000, () => {
  console.log("Socket.IO running on port 8000");
});