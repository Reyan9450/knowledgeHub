import Article from "../models/Article.js";
import { summarizeWithLLM } from "../services/llm.service.js";
import mongoose from "mongoose";

/* ---------------- CREATE ---------------- */
export const createArticle = async (req, res) => {
  const article = await Article.create({
    ...req.body,
    createdBy: req.user.userId,
  });

  res.status(201).json(article);
};

/* ---------------- READ ALL ---------------- */
export const getArticles = async (req, res) => {
  const articles = await Article.find();
  res.json(articles);
};

/* ---------------- READ ONE ---------------- */
export const getArticle = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid article ID" });
  }

  const article = await Article.findById(id);
  if (!article) {
    return res.status(404).json({ message: "Article not found" });
  }

  res.json(article);
};

/* ---------------- UPDATE ---------------- */
export const updateArticle = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid article ID" });
  }

  const article = await Article.findById(id);
  if (!article) {
    return res.status(404).json({ message: "Article not found" });
  }

  if (
    article.createdBy.toString() !== req.user.userId &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ message: "Forbidden" });
  }

  Object.assign(article, req.body);
  await article.save();

  res.json(article);
};

/* ---------------- DELETE ---------------- */
export const deleteArticle = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid article ID" });
  }

  const article = await Article.findById(id);
  if (!article) {
    return res.status(404).json({ message: "Article not found" });
  }

  await article.deleteOne();
  res.json({ message: "Deleted successfully" });
};

/* ---------------- SUMMARIZE ---------------- */
export const summarizeArticle = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid article ID" });
  }

  const article = await Article.findById(id);
  if (!article) {
    return res.status(404).json({ message: "Article not found" });
  }

  const summary = await summarizeWithLLM(article.content);
  article.summary = summary;
  await article.save();

  res.json({ summary });
};
