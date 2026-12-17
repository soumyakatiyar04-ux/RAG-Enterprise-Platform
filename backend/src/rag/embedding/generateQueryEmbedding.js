const generateQueryEmbedding = async (text) => {
  // Import Gemini SDK
  const { GoogleGenAI } = await import("@google/genai");

  // Connect Gemini API
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  // Generate Query Embedding
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: {
      taskType: "RETRIEVAL_QUERY",
    },
  });

  // Return Embedding Values
  return response.embeddings[0].values;
};

module.exports = generateQueryEmbedding;