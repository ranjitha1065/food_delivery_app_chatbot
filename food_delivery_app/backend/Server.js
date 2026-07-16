// server.js (CommonJS)
// Run: node server.js
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// uploads folder
const UPLOAD_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const filename = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    cb(null, filename);
  },
});
const upload = multer({ storage });

// Optional food dataset loader (if you add backend/data/foodDataset.json)
let foodDataset = {};
try {
  const datasetPath = path.join(__dirname, "data", "foodDataset.json");
  if (fs.existsSync(datasetPath)) {
    foodDataset = JSON.parse(fs.readFileSync(datasetPath, "utf8"));
    console.log("Loaded food dataset.");
  } else {
    console.log("No food dataset found at backend/data/foodDataset.json (optional).");
  }
} catch (e) {
  console.error("Failed to load dataset:", e);
}

// ----------------- Upload endpoint -----------------
app.post("/upload", upload.single("image"), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ reply: "No file uploaded." });
    // For demo: return path and success. In production you'd validate/store on cloud.
    console.log("Upload saved:", req.file.path);
    return res.json({ reply: "Image uploaded successfully." });
  } catch (err) {
    console.error("Upload Error:", err);
    return res.status(500).json({ reply: "Upload failed." });
  }
});

// ----------------- Chat endpoint -----------------
// Basic keyword-based responses and dataset lookup for "best food in <state>"
app.post("/chat", (req, res) => {
  try {
    const message = (req.body.message || "").toString().trim().toLowerCase();

    if (!message) return res.json({ reply: "Please send a message." });

    // Spoiled-food detection is handled in frontend; backend keeps simple flows.

    // Track
    if (message.includes("track") || message.includes("order status") || message.includes("track order")) {
      return res.json({ reply: "🚗 Your order is on the way! ETA: 10–15 minutes." });
    }

    // Offers
    if (message.includes("offer") || message.includes("combo") || message.includes("offers")) {
      return res.json({
        reply:
          "🎁 Today's Offers:\n• 20% off pizzas 🍕\n• Buy 1 Get 1 on selected burgers 🍔\n• Free dessert for orders ₹500+ 🍰\n• 10% off combos today!",
      });
    }

    // Feedback / queries
    if (message.includes("feedback") || message.includes("queries") || message.includes("review")) {
      // Example feedback response — could be expanded
      return res.json({
        reply:
          "📋 Kudla Restaurant Feedback:\n⭐ 4.7/5\n“Excellent food and prompt delivery.”\nWould you like to submit your feedback?",
      });
    }

    // Contact
    if (message.includes("contact") || message.includes("reach") || message.includes("phone")) {
      return res.json({ reply: "📞 You can reach us at +91 98765 43210 or support@foodfusion.ai (9 AM - 10 PM)." });
    }

    // Hello
    if (message.includes("hello") || message.includes("hi")) {
      return res.json({ reply: "👋 Hello! I'm FusionBot. Ask about food, combos, offers or AI Chef suggestions." });
    }

    // Thanks
    if (message.includes("thank")) {
      return res.json({ reply: "😊 You're welcome! Enjoy your meal 🍽️" });
    }

    // Dataset quick lookup: "best food in karnataka" or "best restaurant in <state>"
    const bestFoodMatch = message.match(/best (food|dish|dishes|restaurant|restaurants) in ([a-z\s]+)/i);
    if (bestFoodMatch && Object.keys(foodDataset).length) {
      const region = bestFoodMatch[2].trim();
      // try to find a matching state key (case-insensitive)
      const key = Object.keys(foodDataset).find((k) => k.toLowerCase() === region.toLowerCase());
      if (key) {
        const info = foodDataset[key];
        let reply = `🍽️ Best of ${key}:\n`;
        if (info.specialties && info.specialties.length) {
          reply += `• Famous dishes: ${info.specialties.slice(0, 6).join(", ")}\n`;
        }
        if (info.famous_restaurants && info.famous_restaurants.length) {
          const restList = info.famous_restaurants.slice(0, 5).map((r) => `${r.name} (${r.city || "—"})`);
          reply += `• Top places: ${restList.join("; ")}`;
        }
        return res.json({ reply });
      }
    }

    // Default fallback
    return res.json({ reply: "🤖 I'm not sure I understand. Try asking about food, offers, or combos 🍕." });
  } catch (err) {
    console.error("Chat Error:", err);
    return res.status(500).json({ reply: "⚠️ Server issue! Try again later." });
  }
});

// Root
app.get("/", (req, res) => res.send("✅ Food Fusion Chatbot Backend"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
