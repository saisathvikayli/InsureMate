import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

// takes a pdf buffer and returns all the text as one string
const extractText = async (buffer) => {
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(" ");
    fullText += pageText + "\n";
  }

  return fullText.trim();
};

export default extractText;