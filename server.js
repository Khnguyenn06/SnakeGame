const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());

const FILE = path.join(__dirname, "scores.json");

//Read
function readScores() {
  try {
    if (!fs.existsSync(FILE)) return [];
    return JSON.parse(fs.readFileSync(FILE, "utf8") || "[]");
  } catch (err) {
    console.error("Read error:", err);
    return [];
  }
}

//Write
function writeScores(data) {
  try {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Write error:", err);
  }
}

//Validate
function isValidScore(score) {
  return typeof score === "number" && score >= 0 && score <= 1000;
}

//Post
app.post("/score", (req, res) => {
  let { name, score } = req.body;

  if (!name || typeof name !== "string") name = "Player";

  if (!isValidScore(score)) {
    return res.status(400).json({ error: "Invalid score" });
  }

  let scores = readScores();

  scores.push({
    name: name.substring(0, 20),
    score
  });

  scores.sort((a, b) => b.score - a.score);
  scores = scores.slice(0, 10);

  writeScores(scores);

  res.json({ message: "Saved", scores });
});

//Get
app.get("/scores", (req, res) => {
  res.json(readScores());
});

//Test
app.get("/", (req, res) => {
  res.send("Snake API running 🐍");
});

//Start
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});