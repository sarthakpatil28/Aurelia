import { NextRequest, NextResponse } from 'next/server';
import { generateLocalFinancialAdvice, FinancialContextPayload } from '@/lib/ai/financial-advisor';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, context }: { message: string; context: FinancialContextPayload } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;

    // If Gemini API Key is available, use live Gemini API
    if (geminiKey && !geminiKey.includes('your_') && !geminiKey.includes('placeholder')) {
      try {
        const systemPrompt = `You are AURELIA AI, an elite commercial financial advisor for Indian professionals.
You provide clear, empowering, mathematically sound personal finance insights tailored to Indian conventions (INR ₹, Lakhs, Crores, FY April-March, 80C, 80D, NPS, PPF, EPF, Mutual Funds, SIPs, EMIs).
Never make up bank records; use the authenticated user's exact financial context provided below.
Disclaim that advice is educational and not registered SEBI investment advice. Keep tone sophisticated, concise, and structured with Markdown headers and bullet points.

USER FINANCIAL CONTEXT:
${JSON.stringify(context, null, 2)}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    { text: systemPrompt },
                    { text: `User Question: ${message}` },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 800,
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const reply = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            return NextResponse.json({ reply, source: 'gemini-1.5-flash' });
          }
        }
      } catch (err) {
        console.warn('Gemini API call failed, using intelligent local engine', err);
      }
    }

    // Default to our intelligent local financial engine
    const localReply = generateLocalFinancialAdvice(message, context);
    return NextResponse.json({ reply: localReply, source: 'aurelia-intelligence-engine' });
  } catch (error) {
    console.error('AI assistant route error:', error);
    return NextResponse.json(
      { error: 'Internal assistant error' },
      { status: 500 }
    );
  }
}
