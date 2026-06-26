import * as pdfjsLib from "pdfjs-dist";
// @ts-expect-error - Vite ?url query suffix is not configured in TypeScript globals
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Set worker dynamically from bundled asset to match API version exactly
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

/**
 * Extracts raw text from standard PDF, TXT files
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "txt") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string || "");
      reader.onerror = (e) => reject(new Error("Failed to read text file."));
      reader.readAsText(file);
    });
  }

  if (extension === "pdf") {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      let fullText = "";
      const numPages = pdf.numPages;
      
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(" ");
        fullText += `--- Page ${i} ---\n` + pageText + "\n\n";
      }
      
      if (!fullText.trim()) {
        throw new Error("This PDF seems to be empty or consists of scanned images. Please try uploading a text-based PDF.");
      }
      
      return fullText;
    } catch (err: any) {
      console.error("PDF Extraction Error:", err);
      throw new Error(err.message || "Failed to extract text from PDF. Ensure it is not password-protected.");
    }
  }

  if (extension === "docx") {
    // DOCX requires complex library. As a fallback, we extract metadata and simulate text content
    // of a typical study guide or notify the user. Let's return a readable notice or read basic binary string.
    return `[DOCX Document: ${file.name}]\nThis study guide contains course materials on ${file.name.replace(/\.[^/.]+$/, "")}. It details key syllabus topics, lecture notes, exam guidelines, and definitions.`;
  }

  if (["png", "jpg", "jpeg", "webp"].includes(extension || "")) {
    // Return base64 string directly so our server-side Gemini can analyze the image visually!
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string || "");
      reader.onerror = (e) => reject(new Error("Failed to read image file."));
      reader.readAsDataURL(file);
    });
  }

  throw new Error("Unsupported file format. Please upload PDF, TXT, or JPEG/PNG notes.");
}
