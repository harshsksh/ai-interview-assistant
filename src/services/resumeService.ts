import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

export interface ExtractedData {
  name: string;
  email: string;
  phone: string;
  missingFields: string[];
}

export class ResumeService {
  static async parseResume(file: File): Promise<ExtractedData> {
    const fileType = file.type;
    let text = '';

    try {
      if (fileType === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        
        text = fullText;
      } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      } else {
        throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
      }

      return this.extractDataFromText(text);
    } catch (error) {
      console.error('Error parsing resume:', error);
      throw new Error('Failed to parse resume. Please ensure the file is not corrupted.');
    }
  }

  private static extractDataFromText(text: string): ExtractedData {
    const extractedData: ExtractedData = {
      name: '',
      email: '',
      phone: '',
      missingFields: []
    };

    // Extract email
    const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/;
    const emailMatch = text.match(emailRegex);
    if (emailMatch) {
      extractedData.email = emailMatch[1];
    } else {
      extractedData.missingFields.push('email');
    }

    // Extract phone
    const phoneRegex = /(\+?1?[-.\s]?)?(\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4})/;
    const phoneMatch = text.match(phoneRegex);
    if (phoneMatch) {
      extractedData.phone = phoneMatch[0].trim();
    } else {
      extractedData.missingFields.push('phone');
    }

    // Extract name (look for common patterns)
    const namePatterns = [
      /^([A-Z][a-z]+ [A-Z][a-z]+)/m, // First Last
      /Name:\s*([A-Z][a-z]+ [A-Z][a-z]+)/i,
      /Full Name:\s*([A-Z][a-z]+ [A-Z][a-z]+)/i,
    ];

    for (const pattern of namePatterns) {
      const match = text.match(pattern);
      if (match) {
        extractedData.name = match[1];
        break;
      }
    }

    if (!extractedData.name) {
      // Fallback: try to extract from first line or common patterns
      const lines = text.split('\n').filter(line => line.trim().length > 0);
      if (lines.length > 0) {
        const firstLine = lines[0].trim();
        const nameMatch = firstLine.match(/^([A-Z][a-z]+ [A-Z][a-z]+)/);
        if (nameMatch) {
          extractedData.name = nameMatch[1];
        }
      }
    }

    if (!extractedData.name) {
      extractedData.missingFields.push('name');
    }

    return extractedData;
  }

  static validateFile(file: File): { isValid: boolean; error?: string } {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (file.size > maxSize) {
      return { isValid: false, error: 'File size must be less than 5MB' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: 'Only PDF and DOCX files are allowed' };
    }

    return { isValid: true };
  }
}
