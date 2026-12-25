import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { donation, needs } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        mode: "rules",
        explanation: "Gemini API key is not configured. The app will use its built-in matching engine."
      });
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const prompt = `You are a careful community-welfare donation matching assistant.
Compare this donation with these welfare requests. Do not invent facts. Return JSON only:
{"matches":[{"needId":"existing id","score":0,"reason":"short reason"}]}
Only include genuinely relevant matches. Consider item category, quantity, city/area and urgency.
Donation: ${JSON.stringify(donation)}
Requests: ${JSON.stringify(needs)}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
        })
      }
    );

    if (!response.ok) {
      const details = await response.text();
      return NextResponse.json({ error: "Gemini request failed", details }, { status: 502 });
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '{"matches":[]}';
    return NextResponse.json({ mode: "gemini", result: JSON.parse(text) });
  } catch {
    return NextResponse.json({ error: "Could not process matching request." }, { status: 400 });
  }
}
