// =============================
// 🎬 BOOKMYSHOW CLONE MAIN APP
// =============================

const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const cors = require("cors");
const session = require("express-session");
const connectDB = require("./app/config/db");
const Razorpay = require("razorpay");
const MongoStore = require("connect-mongo");
const http = require("http");
const { Server } = require("socket.io");
const morgan = require("morgan"); // <-- ADD THIS
const { swaggerUi, swaggerSpec } = require("./app/config/swagger");

// Models
const SupportMessage = require("./app/models/SupportMessage");

dotenv.config();

// =============================
// ⚙️ Initialize App + HTTP Server
// =============================
const app = express();
const httpServer = http.createServer(app);

// ============================================================
// ⭐ SINGLE SOCKET.IO INSTANCE (NO DUPLICATES)
// ============================================================
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5000", "http://127.0.0.1:5000"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make socket globally accessible
app.set("io", io);

// Global online users map
io.onlineUsers = new Map();

// =============================
// 🧩 Middleware Setup
// =============================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("trust proxy", 1);

app.use(
  cors({
    origin: "http://localhost:5000",
    credentials: true
  })
);

app.use(
  session({
    secret: process.env.SESSION_SECRET || "bookmyshowsecret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/"
    }
  })
);




// Make session user available globally
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// =============================
// 🗄️ Database Connection
// =============================
connectDB();

// =============================
// 🎨 View Engine + Static
// =============================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// =============================
// 💳 Razorpay Setup
// =============================
app.locals.razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// =============================
// 🚏 ROUTES
// =============================
app.use("/", require("./app/routes/home"));
app.use("/auth", require("./app/routes/auth"));
app.use("/movies", require("./app/routes/movies"));
app.use("/theaters", require("./app/routes/theaters"));
app.use("/bookings", require("./app/routes/bookings"));
app.use("/users", require("./app/routes/users"));
app.use("/events", require("./app/routes/events"));
app.use("/plays", require("./app/routes/plays"));
app.use("/sports", require("./app/routes/sports"));
app.use("/search", require("./app/routes/searchRouter"));
app.use('/info', require('./app/routes/infoRoutes'));
app.use(morgan("dev"));


// Swagger route
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Support Chat
app.use("/support", require("./app/routes/support"));
app.use("/admin/support", require("./app/routes/admin/support"));

// Admin
app.use("/admin", require("./app/routes/admin/dashboardRoutes"));
app.use("/admin/venues", require("./app/routes/admin/venueRoutes"));
app.use("/admin", require("./app/routes/admin/booking"));

// APIs
app.use("/api/auth", require("./app/routes/auth"));
app.use("/api/users", require("./app/routes/users"));
app.use("/api/movies", require("./app/routes/movies"));
app.use("/api/theaters", require("./app/routes/theaters"));
app.use("/api/bookings", require("./app/routes/bookings"));

// Users
app.use("/user", require("./app/routes/user/userRoutes"));

// =============================
// 💬 SOCKET.IO — LIVE SUPPORT CHAT
// =============================
io.on("connection", (socket) => {
 

  // USER or ADMIN joins chat room
  socket.on("joinRoom", (payload) => {
    if (!payload || !payload.roomId) return;

    const { roomId, name, email, isAdmin } = payload;

    socket.join(roomId);

    if (isAdmin) {
      socket.join("admins");
    } else {
      io.onlineUsers.set(String(roomId), {
        socketId: socket.id,
        name: name || "User",
        email: email || "N/A",
        lastSeen: new Date(),
      });
    }

    // Send updated active user list to admins
    io.to("admins").emit(
      "activeRooms",
      Array.from(io.onlineUsers.entries()).map(([rid, info]) => ({
        roomId: rid,
        name: info.name,
        email: info.email,
        lastSeen: info.lastSeen,
      }))
    );
  });

  // Handle new message
  socket.on("supportMessage", async (payload) => {
    if (!payload?.roomId || !payload.message) return;

    await SupportMessage.create({
      roomId: String(payload.roomId),
      sender: payload.sender,
      message: payload.message,
      userId: payload.userId || null,
    });

    io.to(payload.roomId).emit("newMessage", {
      roomId: payload.roomId,
      sender: payload.sender,
      message: payload.message,
      createdAt: new Date(),
    });

    io.to("admins").emit("newMessageForAdmin", payload);
  });

  // Admin joins a specific room
  socket.on("adminJoinRoom", ({ roomId }) => {
    socket.join(`admin_${roomId}`);
    io.to(roomId).emit("adminJoined", {
      message: "Support agent joined the chat",
    });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    for (const [rid, info] of io.onlineUsers.entries()) {
      if (info.socketId === socket.id) {
        io.onlineUsers.delete(rid);

        io.to("admins").emit(
          "activeRooms",
          Array.from(io.onlineUsers.entries()).map(([rid, info]) => ({
            roomId: rid,
            name: info.name,
            email: info.email,
            lastSeen: info.lastSeen,
          }))
        );
      }
    }

   
  });
});

// =============================
// 🚨 404 PAGE
// =============================
app.use((req, res) => {
  res.status(404).render("error", { error: "Page Not Found" });
});

// =============================
// 🚀 START SERVER
// =============================
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`✅ Server running: http://localhost:${PORT}`);
  console.log(`🧭 Admin Dashboard: http://localhost:${PORT}/admin/dashboard`);
  console.log(`💬 Live Chat Enabled`);
  console.log(`💳 Razorpay Active`);
  console.log(`http://localhost:5000/api-docs`);
});
