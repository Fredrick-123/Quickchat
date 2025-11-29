// import Message from "../models/Message.js";
// import User from "../models/User";
// import cloudinary from "../lib/cloudinary";
// import {io , userSocketMap} from "../server.js"

// export const getUsersForSidebar = async (req , res) =>{
//     try{
//         const userId = req.User._id;
//         const filteredUsers = await User.find({_id: {$ne: userId }}).select("-password");

//         //count number of messages not seen

//         const unseenMessages = {}
//         const promises = filteredUsers.map(async (user) =>{
//             const message = await Message.find({senderId: user._id, receiverId:userId, seen: false})
//             if(message.length >  0) {
//                 unseenMessages[user._id] = message.length
//             }
//         })
//          await Promise.all(promises);
//          res.json({success: true , users: filteredUsers, unseenMessages})
//     } catch (error) {
//        console.log(error.message);
//        res.json({success: false, message: error.message})
//     }
// }

// //Get all  messages for selected user

// export const getMessages = async (req , res) =>{
//     try{
//         const {id: selectedUserId} = req.params;
//         const myId = req.user._id

//         const messages = await  Message.find({
//             $or: [
//                 {senderId: myId, receiverId: selectedUserId},
//                 {senderId: selectedUserId, receiverId: myId},
//             ]
//         })
       
//         await Message.updateMany({
//             senderId: selectedUserId, receiverId: myId
//         },{seen:true});
//          res.json({success: true , messages})

//     }catch (error){
//          console.log(error.message);
//          res.json({success: false , message: error.message})
//     }

// }

// //api to mark message as seen using message id

// export const markMessageAsSeen = async (req , res) =>{
//     try {
//         const {id} = req.params;
//         await Message.findByIdAndUpdate(id, {seen: true})
//         res.json({success: true})
//     } catch(error) {
//         console.log(error.message);
//         res.json({success:false , message: error.message})
//     }
// }

// //send message to selected user

// export const sendMessage = async (req , res) =>{
//     try{
//      const {text , image} = req.body;
//      const receiverId = req.params.id;
//      const senderId = req.user._id;

//      let imageUrl;
//      if(image){
//             const uploadResponse = await cloudinary.uploader.upload(image)
//             imageUrl = uploadResponse.secure_url
//      }
     
//      const newMessage = await Message.create({
//         senderId,
//         receiverId,
//         text,
//         image: imageUrl
//      })

//      //emit the new message to the reciever's socket
//      const receiverSocketId = userSocketMap[receiverId];
//      if(receiverSocketId){
//         io.to(receiverSocketId).omit("newMessage" , newMessage)
//      }


//      res.json({success: true , newMessage});


//     }catch (error){
//         console.log(error.message);
//         res.json({success: false, message: error.message})
//     }
// }


import Message from "../models/Message.js";
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";

// Get all users for sidebar with unseen message counts
export const getUsersForSidebar = async (req, res) => {
  try {
    const userId = req.user._id; // fixed `req.User` -> `req.user`
    const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password");

    // Count number of messages not seen
    const unseenMessages = {};
    const promises = filteredUsers.map(async (user) => {
      const messages = await Message.find({
        senderId: user._id,
        receiverId: userId,
        seen: false,
      });
      if (messages.length > 0) {
        unseenMessages[user._id] = messages.length;
      }
    });

    await Promise.all(promises);

    res.json({ success: true, users: filteredUsers, unseenMessages });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Get all messages between logged-in user and selected user
export const getMessages = async (req, res) => {
  try {
    const { id: selectedUserId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: selectedUserId },
        { senderId: selectedUserId, receiverId: myId },
      ],
    });

    // Mark all messages from selected user as seen
    await Message.updateMany(
      { senderId: selectedUserId, receiverId: myId, seen: false },
      { seen: true }
    );

    res.json({ success: true, messages });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Mark a single message as seen by ID
export const markMessageAsSeen = async (req, res) => {
  try {
    const { id } = req.params;
    await Message.findByIdAndUpdate(id, { seen: true });
    res.json({ success: true });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Send a new message
export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const receiverId = req.params.id;
    const senderId = req.user._id;

    let imageUrl;
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    const newMessage = await Message.create({
      senderId,
      receiverId,
      text,
      image: imageUrl || "",
    });

    // Emit the new message to the receiver's socket
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage); // fixed typo: `omit` -> `emit`
    }

    res.json({ success: true, newMessage });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
