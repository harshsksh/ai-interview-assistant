import mammoth from 'mammoth';
// Browser-friendly pdfjs import
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js for browser usage - no worker configuration
// PDF parsing will run on the main thread without external dependencies

export interface ParsedResume {
  name?: string;
  email?: string;
  phone?: string;
  text: string;
}

export const parseResume = async (file: File): Promise<ParsedResume> => {
  try {
    console.log('Starting resume parsing for file:', file.name, 'Type:', file.type);
    const text = await extractTextFromFile(file);
    console.log('Extracted text length:', text.length);
    const parsed = extractContactInfo(text);
    console.log('Parsed contact info:', parsed);
    
    return {
      ...parsed,
      text,
    };
  } catch (error) {
    console.error('Error in parseResume:', error);
    throw error;
  }
};

const extractTextFromFile = async (file: File): Promise<string> => {
  const fileType = file.type;
  console.log('Extracting text from file type:', fileType);
  console.log('File name:', file.name);
  console.log('File size:', file.size);
  
  try {
    if (fileType === 'application/pdf') {
      console.log('Processing PDF file...');
      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ 
          data: arrayBuffer,
          useWorkerFetch: false,
          isEvalSupported: false,
          useSystemFonts: true
        });
        const pdf = await loadingTask.promise;
        let textContent = '';
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const content = await page.getTextContent();
          const strings = (content.items as any[]).map((item: any) => ('str' in item ? item.str : '')).join(' ');
          textContent += strings + '\n';
        }
        console.log('PDF text extraction completed, length:', textContent.length);
        return textContent;
      } catch (pdfError) {
        console.error('PDF parsing error:', pdfError);
        // Provide more specific error messages
        if (pdfError instanceof Error) {
          if (pdfError.message.includes('Invalid PDF')) {
            throw new Error('The PDF file appears to be corrupted or invalid. Please try a different file.');
          } else if (pdfError.message.includes('network')) {
            throw new Error('Network error while processing PDF. Please check your internet connection and try again.');
          } else {
            throw new Error(`PDF processing failed: ${pdfError.message}`);
          }
        }
        throw new Error('PDF processing failed due to an unknown error. Please try a different file.');
      }
    } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      console.log('Processing DOCX file...');
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      console.log('DOCX text extraction completed, length:', result.value.length);
      return result.value;
    } else {
      throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
    }
  } catch (error) {
    console.error('Error in extractTextFromFile:', error);
    throw new Error(`Failed to extract text from file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

const extractContactInfo = (text: string): Partial<ParsedResume> => {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const phoneRegex = /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
  const nameRegex = /^[A-Z][a-z]+ [A-Z][a-z]+/gm;
  
  const emails = text.match(emailRegex) || [];
  const phones = text.match(phoneRegex) || [];
  const names = text.match(nameRegex) || [];
  
  return {
    name: names[0] || undefined,
    email: emails[0] || undefined,
    phone: phones[0] || undefined,
  };
};

