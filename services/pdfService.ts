import * as pdfjsLib from 'pdfjs-dist';

// The pdf.js worker is bundled with the app. `?url` makes Vite copy the file into
// dist/assets and hand us its local URL, so no network is needed (it used to come
// from unpkg.com). The version always matches the pinned pdfjs-dist in package.json.
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const extractTextFromPdf = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Load the document
    const loadingTask = pdfjsLib.getDocument({ 
      data: arrayBuffer,
      // Ensure we don't try to use Node.js standard fonts in browser
      disableFontFace: false, 
    });
    
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      // textContent.items contains the text strings.
      // We join them with space. Depending on PDF layout, this might need refinement,
      // but standard extraction usually works well enough for speed reading.
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
        
      fullText += pageText + ' ';
    }
    
    if (!fullText.trim()) {
      throw new Error("Extracted text is empty. The PDF might contain images instead of text.");
    }
    
    return fullText;
  } catch (error: any) {
    console.error('Error extracting PDF text:', error);
    
    // Provide more specific error messages if possible
    let msg = 'Failed to parse PDF.';
    if (error.name === 'PasswordException') {
      msg = 'PDF is password protected.';
    } else if (error.message) {
      msg = error.message;
    }
    
    throw new Error(`${msg} Please try copying the text manually.`);
  }
};