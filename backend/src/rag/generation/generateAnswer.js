const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Generate Answer
const generateAnswer = async (question, context) => {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
    });

    const prompt = `
        Answer the question using the given context.

        Context:
        ${context}

        Question:
        ${question}

        Answer:
        `;

    const result = await model.generateContent(prompt);

    const response = result.response.text();

    return response;
  } catch (error) {
    console.log("Generate Answer Error:", error.message);
    throw error;
  }
};

module.exports = generateAnswer;