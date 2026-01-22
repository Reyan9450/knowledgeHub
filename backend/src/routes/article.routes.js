import express from "express";
import { auth } from "../middleware/auth.middleware.js";
import { role } from "../middleware/role.middleware.js";
import * as c from "../controllers/article.controller.js";

const router = express.Router();

router.use(auth);
router.post("/", c.createArticle);
router.get("/", c.getArticles);
router.get("/:id", c.getArticle);
router.put("/:id", c.updateArticle);
router.delete("/:id", role("admin"), c.deleteArticle);
router.post("/:id/summarize", c.summarizeArticle);

export default router;
