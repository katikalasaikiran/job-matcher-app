const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// ==========================================
// 1. MONGODB CONNECTION (The "M" in MERN)
// ==========================================
// Replace this string with your local MongoDB or Atlas URL if you want to save history.
// For now, we will focus on the logic, but I'll add the Schema for you.
// mongoose.connect('mongodb://localhost:27017/jobmatcher');

// Schema to save history (Optional)
const AnalysisSchema = new mongoose.Schema({
  resumeText: String,
  jobDescText: String,
  score: Number,
  date: { type: Date, default: Date.now },
});
const Analysis = mongoose.model("Analysis", AnalysisSchema);

// ==========================================
// 2. THE LOGIC (Text Processing)
// ==========================================
// List of common words to ignore (Stop Words)
const stopWords = new Set([
  "a",
  "about",
  "above",
  "after",
  "again",
  "against",
  "all",
  "am",
  "an",
  "and",
  "any",
  "are",
  "as",
  "at",
  "be",
  "because",
  "been",
  "before",
  "being",
  "below",
  "between",
  "both",
  "but",
  "by",
  "can",
  "did",
  "do",
  "does",
  "doing",
  "don",
  "down",
  "during",
  "each",
  "few",
  "for",
  "from",
  "further",
  "had",
  "has",
  "have",
  "having",
  "he",
  "her",
  "here",
  "hers",
  "herself",
  "him",
  "himself",
  "his",
  "how",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "itself",
  "just",
  "me",
  "more",
  "most",
  "my",
  "myself",
  "no",
  "nor",
  "not",
  "now",
  "of",
  "off",
  "on",
  "once",
  "only",
  "or",
  "other",
  "our",
  "ours",
  "ourselves",
  "out",
  "over",
  "own",
  "s",
  "same",
  "she",
  "should",
  "so",
  "some",
  "such",
  "t",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "themselves",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "through",
  "to",
  "too",
  "under",
  "until",
  "up",
  "very",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "you",
  "your",
  "yours",
  "yourself",
  "yourselves",
]);

const cleanText = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "") // Remove punctuation
    .split(/\s+/) // Split into array of words
    .filter((word) => word.length > 2 && !stopWords.has(word)); // Remove short words and stop words
};

// ==========================================
// 3. API ENDPOINT
// ==========================================
app.post("/api/analyze", async (req, res) => {
  try {
    const { resume, jobDesc } = req.body;

    if (!resume || !jobDesc) {
      return res
        .status(400)
        .json({ error: "Please provide both text fields." });
    }

    // 1. Process Texts
    const resumeWords = new Set(cleanText(resume));
    const jdWords = cleanText(jobDesc); // We keep this as an array first to count frequency if needed
    const uniqueJdWords = new Set(jdWords); // Unique keywords in JD

    // 2. Calculate Matches
    let matchCount = 0;
    const matchedKeywords = [];
    const missingKeywords = [];

    uniqueJdWords.forEach((word) => {
      if (resumeWords.has(word)) {
        matchCount++;
        matchedKeywords.push(word);
      } else {
        missingKeywords.push(word);
      }
    });

    // 3. Calculate Score
    // Prevent division by zero if JD is empty
    const totalKeywords = uniqueJdWords.size;
    const score =
      totalKeywords === 0 ? 0 : Math.round((matchCount / totalKeywords) * 100);

    // 4. Return Result
    res.json({
      score: score,
      totalKeywords: totalKeywords,
      matchedCount: matchCount,
      missingKeywords: missingKeywords, // These are the words the user needs to add!
      matchedKeywords: matchedKeywords,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during analysis." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
