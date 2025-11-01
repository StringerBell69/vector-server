import { Injectable, BadRequestException } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';

@Injectable()
export class FileService {
  // Kept same method signature to avoid breaking code
  async downloadAndExtractText(fileUrl: string): Promise<string> {
    try {
      // Since you only accept PDFs, call PDF handler
      return await this.extractPdfText(fileUrl);
    } catch (error: any) {
      throw new BadRequestException(`Failed to process PDF: ${error.message}`);
    }
  }

  private async extractPdfText(fileUrl: string): Promise<string> {
    try {
      // ✅ pdf-parse v2 supports reading directly from URL
      const parser = new PDFParse({ url: fileUrl });
      const result = await parser.getText();
      return result.text;
    } catch (error: any) {
      throw new BadRequestException(`Failed to parse PDF: ${error.message}`);
    }
  }

  chunkText(
    text: string,
    chunkSize: number = 500,
    overlap: number = 50,
  ): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      let chunk = text.slice(start, end);

      if (end < text.length) {
        const lastPeriod = chunk.lastIndexOf('.');
        const lastNewline = chunk.lastIndexOf('\n');
        const breakPoint = Math.max(lastPeriod, lastNewline);

        if (breakPoint > chunkSize * 0.5) {
          chunk = chunk.slice(0, breakPoint + 1);
          start += breakPoint + 1;
        } else {
          start = end;
        }
      } else {
        start = end;
      }

      chunks.push(chunk.trim());

      if (start < text.length && overlap > 0) {
        start = Math.max(start - overlap, 0);
      }
    }

    return chunks.filter((chunk) => chunk.length > 0);
  }
}
