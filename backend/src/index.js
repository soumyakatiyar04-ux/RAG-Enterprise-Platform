const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const dotenv = require("dotenv");
dotenv.config({ path: require("path").join(__dirname, ".env") });

const connection = require("./config/db");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

const userRouter = require("./routes/userRoute");
const authRouter = require("./routes/authRoute");
const organizationRouter = require("./routes/organizationRoute");
const knowledgebaseRouter = require("./routes/knowledgebaseRoute");
const documentRouter = require("./routes/documentRoute");
const ragRouter = require("./routes/ragRoute");

const chatRouter = require("./routes/chatRoute");
const conversationRouter = require("./routes/conversationRoute");

app.use(require("./middleware/auditMiddleware"));
app.use("/api/analytics", require("./routes/analyticsRoute"));
app.use("/api/admin", require("./routes/adminRoute"));

// User Routes
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/organization", organizationRouter);
app.use("/api/knowledge", knowledgebaseRouter);
app.use("/api/document", documentRouter);
app.use("/api/rag/document", ragRouter);

app.use("/api/chat", chatRouter)
app.use("/api/chat/conversation", conversationRouter);

const startServer = async () => {
  const connected = await connection();

  if (connected) {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server running on port ${process.env.PORT || 8000}`);
    });
  }
};

startServer();