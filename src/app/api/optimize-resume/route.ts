import { NextRequest, NextResponse } from 'next/server';
import { optimizeResumeWithAI } from '@/lib/atsBeaterEngine';
import { CandidateApplication, JobDescription } from '@/types/recruitment';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      candidate,
      job,
      selectedMissingKeywords = [],
      apiKey,
      lang = 'pt',
    }: {
      candidate: CandidateApplication;
      job: JobDescription;
      selectedMissingKeywords?: string[];
      apiKey?: string;
      lang?: 'pt' | 'en';
    } = body;

    if (!candidate || !job) {
      return NextResponse.json(
        { error: 'Missing candidate or job payload.' },
        { status: 400 }
      );
    }

    const optimization = await optimizeResumeWithAI(
      candidate,
      job,
      selectedMissingKeywords,
      apiKey,
      lang === 'en' ? 'en' : 'pt'
    );

    return NextResponse.json({ optimization });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Resume optimization failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
