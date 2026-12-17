const chunkText = (pages) => {
  const chunkSize = 1000;
  const overlap = 150;

  const chunks = [];

  let chunkIndex = 0;

  // Loop through every page
  pages.forEach((page, index) => {
    const text = page.content;
    const pageNumber = page.pageNumber || index + 1;

    let start = 0;

    // Divide text into small chunks
    while (start < text.length) {
      const content = text.substring(start, start + chunkSize);

      chunks.push({
        chunkIndex: chunkIndex,
        content: content,
        pageNumber: pageNumber,
      });

      chunkIndex++;

      // Move forward with overlap
      start = start + chunkSize - overlap;
    }
  });

  return chunks;
};

module.exports = chunkText;