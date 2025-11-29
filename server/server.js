import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { connectDB } from "./lib/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";

import { Server } from "socket.io";

// Create Express app and HTTP server
const app = express();
const server = http.createServer (app)

// Initialize socket.io server
export const io = new  Server(server , {
    cors: {origin: "*"}
})


// Store online users
export const userSocketMap = {}; // {userId: socketId . }

// Socket.io connection handler
io.on("connection" , (socket) =>{
    const userId = socket.handshake.query.userId;
    console.log("User connected" , userId);
    if(userId) userSocketMap[userId] = socket.id

    //emit online user to all connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("disconnect" ,  () =>{
        console.log("User Disconnected" , userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap))
    })
})

// Middleware setup
app.use(express.json({limit: "4mb"}));
app.use(cors());

// Routes setup
app.use("/api/status", (req, res)=> res.send("Server is live"));
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);



// connect to MongoDb
  await connectDB();
if(process.env.NODE_ENV !== "production"){
 const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log("Server is running on PORT: " + PORT));
}

export default server;



// import express from "express";
// import cors from "cors";
// import "dotenv/config";
// import mongoose from "mongoose";

// import userRouter from "./routes/userRoutes.js";
// import messageRouter from "./routes/messageRoutes.js";

// const app = express();
// app.use(cors());
// app.use(express.json({ limit: "5mb" }));

// // Routes
// app.use("/api/auth", userRouter);
// app.use("/api/messages", messageRouter);

// // MongoDB connection
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log("MongoDB connected"))
//   .catch(err => console.log(err));

// app.listen(process.env.PORT || 5000, () =>
//   console.log(`Server running on port ${process.env.PORT || 5000}`)
// );
