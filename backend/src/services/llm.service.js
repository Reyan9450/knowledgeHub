import axios from "axios";

export const summarizeWithLLM = async (content) => {
  if (!content) return "No content to summarize.";

  try {
    const response = await axios.post(
      "https://api-inference.huggingface.co/pipeline/summarization",
      {
        inputs: content,
        parameters: {
          min_length: 30,
          max_length: 80,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
        },
        timeout: 30000,
      }
    );

    return response.data.summary_text;
  } catch (err) {
    console.error("HF pipeline failed:", err.response?.status);

    // ✅ GUARANTEED FALLBACK
    return content.split(".").slice(0, 2).join(".").trim() + ".";
  }
};
