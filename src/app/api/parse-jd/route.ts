import { NextRequest, NextResponse } from 'next/server';
import { parseJobDescriptionWithAI } from '@/lib/jdParser';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rawText, apiKey }: { rawText: string; apiKey?: string } = body;

    if (!rawText || !rawText.trim()) {
      return NextResponse.json(
        { error: 'Cole o texto da vaga para extrair os dados.' },
        { status: 400 }
      );
    }

    const job = await parseJobDescriptionWithAI(rawText, apiKey);
    return NextResponse.json({ job });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : 'Falha ao processar descrição da vaga';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
