import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "./Dashboard.css";

export default function Dashboard() {
  const [articles, setArticles] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await api.get("/articles");
        setArticles(res.data);
      } catch (err) {
        setError("Failed to load articles. Please try again later.");
        console.error("Error fetching articles:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, []);

  const createArticle = async (e) => {
    e.preventDefault();
    const trimmedTitle = title?.trim() || '';
    const trimmedContent = content?.trim() || '';
    
    if (!trimmedTitle || !trimmedContent) {
      setError("Please fill in all fields");
      return;
    }
    
    try {
      setIsLoading(true);
      await api.post("/articles", { 
        title: title.trim(), 
        content: content.trim() 
      });
      // Refresh the articles list
      const res = await api.get("/articles");
      setArticles(res.data);
      // Reset form
      setTitle("");
      setContent("");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create article");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewArticle = (id) => {
    navigate(`/article/${id}`);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Your Articles</h1>
      </div>

      <div className="create-article-card">
        <h3>Create New Article</h3>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={createArticle}>
          <div className="form-group">
            <label htmlFor="article-title">Title</label>
            <input
              id="article-title"
              type="text"
              className="form-control"
              placeholder="Enter article title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="article-content">Content</label>
            <textarea
              id="article-content"
              className="form-control"
              placeholder="Write your article content here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isLoading || !title.trim() || !content.trim()}
          >
            {isLoading ? 'Publishing...' : 'Publish Article'}
          </button>
        </form>
      </div>

      <div className="articles-section">
        <h3>Your Articles ({articles.length})</h3>
        {isLoading && articles.length === 0 ? (
          <p>Loading articles...</p>
        ) : articles.length === 0 ? (
          <p>No articles found. Create your first article above!</p>
        ) : (
          <div className="articles-grid">
            {articles.map((article) => (
              <div key={article._id} className="article-card">
                <h3 className="article-title">{article?.title || 'Untitled Article'}</h3>
                <p className="article-preview">
                  {article?.content?.length > 0 
                    ? (article.content.length > 150 
                        ? `${article.content.substring(0, 150)}...` 
                        : article.content)
                    : 'No content available'}
                </p>
                <div className="article-actions">
                  <button 
                    className="btn btn-view"
                    onClick={() => handleViewArticle(article._id)}
                  >
                    Read More →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
