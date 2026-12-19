
"use client";

import { socket } from "@/lib/socket";
import { useEffect, useState } from "react";

interface ChatProps {
  userId: string;
  receiverId: string;
}

interface Message {
  senderId: string;
  receiverId: string;
  message: string;
  createdAt: Date;
}

export default function Chat({
  userId,
  receiverId,
}: ChatProps) {

  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {

    socket.connect();

    // Register current user
    socket.emit("register-user", userId);

    // Listen for messages
    const handleMessage = (data: Message) => {
      setMessages((prev) => [...prev, data]);
    };

    socket.on("receive-message", handleMessage);

    return () => {
      socket.off("receive-message", handleMessage);
      socket.disconnect();
    };

  }, [userId]);

  const sendMessage = () => {

    if (!text.trim()) return;

    const newMessage: Message = {
      senderId: userId,
      receiverId,
      message: text,
      createdAt: new Date(),
    };

    // Display message for sender
    setMessages((prev) => [...prev, newMessage]);

    // Send to receiver
    socket.emit("private-message", newMessage);

    setText("");
  };

  return (
    <div className="max-w-md border rounded-lg p-4">

      <h2 className="font-bold mb-4">
        Chat with {receiverId}
      </h2>

      <div className="h-80 overflow-y-auto space-y-3">

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-3 rounded-lg max-w-[80%] ${
              msg.senderId === userId
                ? "bg-blue-500 text-white ml-auto"
                : "bg-gray-200 text-black"
            }`}
          >
            {msg.message}
          </div>
        ))}

      </div>

      <div className="flex gap-2 mt-4">

        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="border rounded px-3 py-2 flex-1"
        />

        <button
          onClick={sendMessage}
          className="bg-blue-500 text-white px-4 rounded"
        >
          Send
        </button>

      </div>

    </div>
  );
}
