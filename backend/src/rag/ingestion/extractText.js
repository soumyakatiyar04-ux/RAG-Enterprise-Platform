const extractDocumentText = require("../../utils/extractDocumentText");

// Extract text from document
const extractText = async (filePath, fileName) => {
  const result = await extractDocumentText(filePath, fileName);

  return result;
};

module.exports = extractText;
