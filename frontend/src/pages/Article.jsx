import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api";
import "./Article.css";

export default function Article() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (err) {
        setError("Failed to load article. Please try again later.");
        console.error("Error fetching article:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  const handleSummarize = async () => {
    try {
      setIsSummarizing(true);
      const res = await api.post(`/articles/${id}/summarize`);
      setArticle(prev => ({ ...prev, summary: res.data.summary }));
    } catch (err) {
      setError("Failed to generate summary. Please try again.");
      console.error("Error generating summary:", err);
    } finally {
      setIsSummarizing(false);
    }
  };

  if (loading) {
    return (
      <div className="article-container">
        <div className="loading-state">Loading article...</div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="article-container">
        <div className="error-message">
          {error || "Article not found"}
          <button onClick={() => navigate(-1)} className="btn btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="article-container">
      <Link to="/dashboard" className="back-link">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        Back to Dashboard
      </Link>
      
      <article>
        <header className="article-header">
          <h1 className="article-title">{article.title || 'Untitled Article'}</h1>
          <div className="article-meta">
            <span>Created on: {new Date(article.createdAt).toLocaleDateString()}</span>
          </div>
        </header>
        
        <div className="article-content">
          {article.content?.split('\n').map((paragraph, index) => (
            <p key={index}>{paragraph || <br />}</p>
          ))}
        </div>
        
        <div className="article-actions">
          <button 
            onClick={handleSummarize} 
            className="btn btn-primary"
            disabled={isSummarizing || article.summary}
          >
            {isSummarizing ? (
              <>
                <span className="loading-spinner"></span>
                Generating...
              </>
            ) : article.summary ? (
              'Summary Generated'
            ) : (
              'Generate Summary'
            )}
          </button>
        </div>
        
        {article.summary && (
          <div className="summary-section">
            <h3>AI-Generated Summary</h3>
            <div className="summary-content">
              {article.summary}
            </div>
          </div>
        )}
      </article>
      
      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
