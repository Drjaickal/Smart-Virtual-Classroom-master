const express = require("express");
const morgan = require("morgan");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const http = require("http");
const socketIo = require("socket.io");
const admin = require('firebase-admin');

require("dotenv").config();

require("./config/db"); 
const serviceAccount = require('./serviceAccountKey.json');

// --- Routes Imports ---
const SeanceController = require("./routes/SeanceController");
const courses_route = require("./routes/Courses.route");
const Task = require("./routes/Task.js");
const Quiz = require("./routes/Quiz.js");
const Grade = require("./routes/Grade.js");
const questionRouter = require("./routes/question");
const anwerRouter = require("./routes/answer");
const CommentCourse = require("./routes/CommentCourse");
const Notification = require("./routes/notification");
const ClassRouter = require("./routes/Class.js");
const SchedulerRouter = require("./routes/Scheduler.js");
const InvitationClassRouter = require("./routes/InvitationClass.js");
const authRouter = require("./routes/auth.route");
const userRouter = require("./routes/user.route");

// --- App & Server Initialization ---
const app = express();
const server = http.createServer(app);
const io = socketIo(server);
const port = process.env.PORT || 5000;

// --- Firebase Initialization ---
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// --- Middleware Configuration ---
app.enable("trust proxy");

// Correct CORS configuration for your login and API requests
app.use(cors({
  origin: 'http://localhost:3000', 
  credentials: true
}));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// --- Static File Routes ---
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static("uploads"));
app.use("/file", express.static("file"));

// --- API Routes ---
app.use("/api", authRouter);
app.use("/api", userRouter);
app.use("/seance", SeanceController);
app.use("/courses", courses_route);
app.use("/task", Task);
app.use("/quiz", Quiz);
app.use("/grade", Grade);
app.use("/question", questionRouter);
app.use("/answer", anwerRouter);
app.use("/coursesComment", CommentCourse);
app.use("/notification", Notification);
app.use("/class", ClassRouter);
app.use("/scheduler", SchedulerRouter);
app.use("/invitationclass", InvitationClassRouter);

// --- Socket.IO Connection Logic (abbreviated for clarity) ---
io.on("connection", (socket) => {
  console.log(`New User connected: ${socket.id}`);
  socket.on("disconnect", () => {
    console.log("User disconnected!");
  });
  // ... other socket events
});

// --- Fallback and Server Start ---
app.use((req, res) => {
  res.sendFile(path.join(__dirname + "/index.html"));
});
server.listen(port, () => console.log(`Listening on port ${port}`));