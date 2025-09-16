import io from "socket.io-client";

// This connects your frontend to your local backend server using the environment variable
const ENDPOINT = process.env.REACT_APP_SOCKET_URL || "http://localhost:5000";

const sockets = io(ENDPOINT);

export default sockets;