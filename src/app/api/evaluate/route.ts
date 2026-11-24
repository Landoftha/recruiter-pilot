import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';
import { processResumeSubmission } from '@/lib/evaluationEngine';
import { JobDescription, ResumeFileFormat } from '@/types/recruitment';

async function extractTextFromBuffer(
  buffer: Buffer,
  fileName: string
): Promise<{ text: string; format: ResumeFileFormat }> {
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.docx')) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      if (result.value && result.value.trim().length > 0) {
        return { text: result.value, format: 'DOCX' };
      }
    } catch {
      // Fallback to UTF-8 text if the file was a plain text file with .docx extension
    }
    return { text: buffer.toString('utf-8'), format: 'DOCX' };
  }

  if (lower.endsWith('.pdf')) {
    try {
      const pdfParseModule = await import('pdf-parse');
      const pdfParse = pdfParseModule.default || pdfParseModule;
      const data = await pdfParse(buffer);
      if (data.text && data.text.trim().length > 0) {
        return { text: data.text, format: 'PDF' };
      }
    } catch {
      // Fallback if buffer is synthetic text or non-standard PDF
    }
    return { text: buffer.toString('utf-8'), format: 'PDF' };
  }

  return { text: buffer.toString('utf-8'), format: 'TXT' };
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      const jobJson = formData.get('job') as string | null;
      const apiKey = (formData.get('apiKey') as string | null) || undefined;
      const langRaw = (formData.get('lang') as string | null) || 'pt';
      const lang = langRaw === 'en' ? 'en' : 'pt';

      if (!file || !jobJson) {
        return NextResponse.json(
          { error: 'Missing resume file or job description payload.' },
          { status: 400 }
        );
      }

      const job: JobDescription = JSON.parse(jobJson);
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const { text, format } = await extractTextFromBuffer(buffer, file.name);

      const candidate = await processResumeSubmission({
        rawText: text,
        fileName: file.name,
        fileFormat: format,
        job,
        apiKey,
        lang,
      });

      return NextResponse.json({ candidate });
    }

    // JSON payload (for preset batch processing or pasted resume text)
    const body = await req.json();
    const {
      rawText,
      fileName = 'Uploaded_Resume.txt',
      fileFormat = 'TXT',
      job,
      apiKey,
      lang = 'pt',
    }: {
      rawText: string;
      fileName?: string;
      fileFormat?: ResumeFileFormat;
      job: JobDescription;
      apiKey?: string;
      lang?: 'pt' | 'en';
    } = body;

    if (!rawText || !job) {
      return NextResponse.json(
        { error: 'Missing rawText or job description.' },
        { status: 400 }
      );
    }

    const candidate = await processResumeSubmission({
      rawText,
      fileName,
      fileFormat,
      job,
      apiKey,
      lang: lang === 'en' ? 'en' : 'pt',
    });

    return NextResponse.json({ candidate });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Resume processing failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
