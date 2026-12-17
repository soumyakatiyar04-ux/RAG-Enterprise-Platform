const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

// EXTRACT TEXT FROM DOCUMENT
const extractDocumentText = async (filePath, fileName) => {
  const extension = path.extname(fileName).toLowerCase();

  let pages = [];

  // PDF FILE
  if (extension === ".pdf") {
    const buffer = await fs.promises.readFile(filePath);

    let pageNumber = 0;

    const options = {
      pagerender: async (pageData) => {
        pageNumber++;

        const textContent = await pageData.getTextContent();

        const pageText = textContent.items.map((item) => item.str).join(" ");

        return `[[PAGE_${pageNumber}]]\n${pageText}`;
      },
    };

    const result = await pdfParse(buffer, options);

    const pageData = result.text.split(/\[\[PAGE_(\d+)\]\]/);

    for (let i = 1; i < pageData.length; i += 2) {
      pages.push({
        pageNumber: Number(pageData[i]),
        content: pageData[i + 1].trim(),
      });
    }
  }

  // DOCX FILE
  else if (extension === ".docx") {
    const result = await mammoth.extractRawText({
      path: filePath,
    });

    pages.push({
      pageNumber: null,
      content: result.value,
    });
  }

  // TXT, CSV, MARKDOWN FILE
  else if (
    extension === ".txt" ||
    extension === ".csv" ||
    extension === ".md"
  ) {
    const text = await fs.promises.readFile(filePath, "utf8");

    pages.push({
      pageNumber: null,
      content: text,
    });
  }

  // UNSUPPORTED FILE
  else {
    throw new Error("Unsupported document type");
  }

  // COMBINE ALL TEXT
  const fullText = pages.map((page) => page.content).join("\n\n");

  return {
    fullText,
    pages,
  };
};

module.exports = extractDocumentText;