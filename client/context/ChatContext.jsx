// import { createContext, useContext, useEffect, useState } from "react";
// import AuthContext from "./AuthContext";
// import toast from "react-hot-toast";

// export const ChatContext = createContext();

// export const ChatProvider = ({ children }) => {

// const [messages, setMessages] = useState([]);
// const [users, setUsers] = useState([]);
// const [selectedUser, setSelectedUser] = useState(null)
// const [unseenMessages, setUnseenMessages] = useState ({})

// const {socket , axios} = useContext(AuthContext);


// const getUsers = async () => {
//   try {
//     const { data } = await axios.get("/api/messages/users");
//     if (data.success) {
//       setUsers(data.users);
//       setUnseenMessages(data.unseenMessages);
//     }
//   } catch (error) {
//     toast.error(error.message);
//   }
// };


// // function to get messages for selected user
// const getMessages = async (userId) => {
//   try {
//     const { data } = await axios.get(`/api/messages/${userId}`);
//     if (data.success) {
//       setMessages(data.messages);
//     }
//   } catch (error) {
//     toast.error(error.message);
//   }
// };


// const sendMessage = async (messageData) => {
//   try {
//     const { data } = await axios.post(`/api/messages/send/${selectedUser._id}`, messageData);
//     if (data.success) {
//       setMessages((prevMessages) => [...prevMessages, data.newMessage]);
//     } else {
//       toast.error(data.message);
//     }
//   } catch (error) {
//     toast.error(error.message);
//   }
// };


// // function to subscribe to messages for selected user
// // const subscribeToMessages = () => {
// //   if (!socket) return;

// //   socket.on("newMessage", async (newMessage) => {
// //     if (selectedUser && newMessage.senderId === selectedUser._id) {
// //       // mark message as seen
// //       newMessage.seen = true;
// //       setMessages((prevMessages) => [...prevMessages, newMessage]);
// //       await axios.put(`/api/messages/mark/${newMessage._id}`);
// //       } else {
// //         setUnseenMessages((prevUnseenMessages)=>({
// //             ...prevUnseenMessages,[newMessage.senderId] :
// //             prevUnseenMessages[newMessage.senderId]? prevUnseenMessages
// //             [newMessage.senderId]+ 1 : 1
// //         }))
// //       }
// //     }
// //   });
// // };
// const subscribeToMessages = async () => {
//   if (!socket) return;

//   socket.on("newMessage",  (newMessage) => {
//     if (selectedUser && newMessage.senderId === selectedUser._id) {
//       // Mark message as seen
//       newMessage.seen = true;
//       setMessages((prevMessages) => [...prevMessages, newMessage]);
//       axios.put(`/api/messages/mark/${newMessage._id}`);

//     } else {
//       // Update unseen messages count
//       setUnseenMessages((prevUnseenMessages) => ({
//         ...prevUnseenMessages,
//         [newMessage.senderId]: prevUnseenMessages[newMessage.senderId]
//           ? prevUnseenMessages[newMessage.senderId] + 1
//           : 1,
//       }));
//     }
//   });
// };


// // Function to unsubscribe from messages
// const unsubscribeFromMessages = () => {
//   if (socket) socket.off("newMessage");
// };

// useEffect(() => {
//   // Subscribe when component mounts or selectedUser/socket changes
//   subscribeToMessages();

//   // Cleanup: unsubscribe when component unmounts or dependencies change
//   return () => unsubscribeFromMessages();
// }, [socket, selectedUser]);





//   const value = {
//     // Add any state or functions you want to share here
//     messages , users , selectedUser , getUsers , setMessages , sendMessage ,setSelectedUser , unseenMessages , setUnseenMessages 
//   };

//   return (
//     <ChatContext.Provider value={value}>
//       {children}
//     </ChatContext.Provider>
//   );
// };

import { createContext, useContext, useEffect, useRef, useState } from "react";
import AuthContext from "./AuthContext";
import toast from "react-hot-toast";

// eslint-disable-next-line react-refresh/only-export-components
export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {

  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unseenMessages, setUnseenMessages] = useState({});

  const { socket, axios } = useContext(AuthContext);

  // Store latest selectedUser in a ref to avoid stale state inside socket listener
  const selectedUserRef = useRef(null);

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);


  // Fetch user list
  const getUsers = async () => {
    try {
      const { data } = await axios.get("/api/messages/users");
      if (data.success) {
        setUsers(data.users);
        setUnseenMessages(data.unseenMessages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };


  // Get messages with a user
  const getMessages = async (userId) => {
    try {
      const { data } = await axios.get(`/api/messages/${userId}`);
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };


  // Send message
  const sendMessage = async (messageData) => {
    try {
      const { data } = await axios.post(`/api/messages/send/${selectedUser._id}`, messageData);

      if (data.success) {
        setMessages((prev) => [...prev, data.newMessage]);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };


  // Subscribe to socket messages only ONCE
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      const currentUser = selectedUserRef.current;

      if (currentUser && newMessage.senderId === currentUser._id) {
        // If chatting with sender → mark seen
        newMessage.seen = true;
        setMessages((prev) => [...prev, newMessage]);
        axios.put(`/api/messages/mark/${newMessage._id}`);
      } else {
        // Increase unseen count
        setUnseenMessages((prev) => ({
          ...prev,
          [newMessage.senderId]: (prev[newMessage.senderId] || 0) + 1
        }));
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => socket.off("newMessage", handleNewMessage);

  }, [socket]); // only depends on socket


  const value = {
    messages,
    users,
    selectedUser,
    unseenMessages,
    getUsers,
    getMessages,
    sendMessage,
    setSelectedUser,
    setMessages,
    setUnseenMessages,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
