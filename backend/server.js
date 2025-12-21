const express = require("express");
const cors = require("cors");
const path = require("path");
require('dotenv').config(); 

const db = require("./db"); 
const app = express();
const PORT = 4000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(cors({
  origin: [
    "https://students-learning-web.vercel.app", 
    "http://localhost:7000",                   
    "http://localhost:5173"                     
  ], 
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true 
}));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

(async () => {
  try {
    console.log("⏳ Connecting to Database...");
    
    app.use("/api", require("./api/query/index"));

    app.listen(PORT, () => {
      console.log(`✅ Server running on Port: ${PORT}`);
      console.log(`✅ Database Status: Connected`);
    });
  } catch (err) {
    console.error("❌ Failed to connect to MySQL:", err);
  }
})();