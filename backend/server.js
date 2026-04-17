import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true
  }
});


io.on("connection", (socket) => {

  console.log("User Connected:", socket.id);


  // join room
  socket.on("join-room", (room) => {

    socket.join(room);

    console.log(`User ${socket.id} joined room ${room}`);

  });


  // send message to room
  socket.on("message", (data) => {

    console.log(data);

    io.to(data.room).emit("recieve", data);

  });


  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });

});


httpServer.listen(3000, () => {
  console.log("Server running on port 3000");
});