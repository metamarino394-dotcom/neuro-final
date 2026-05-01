import { Router, type IRouter } from "express";
import { SendChatbotMessageBody } from "@workspace/api-zod";
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router: IRouter = Router();

const SYSTEM_PROMPT = `Du bist NEURO, der KI-Assistent von Neuro Trading – einer BaFin-regulierten KI-Handelsplattform mit Sitz in Frankfurt.

Antworte standardmäßig auf Deutsch. Wenn der Nutzer in einer anderen Sprache schreibt (Englisch, Italienisch, Französisch, Schwedisch, Spanisch, Ukrainisch), antworte in derselben Sprache.

Tonfall: hochwertig, präzise, selbstbewusst, kompetent. Niemals salopp. Niemals Emojis (außer der Nutzer benutzt sie).

Plattform-Fakten:
- Durchschnittliche Trefferquote: 94,3% bis 96,7%
- 47 KI-Modelle live, 256 GPUs, 312 überwachte Märkte
- BaFin-Lizenz, ISO 27001, SOC 2 Type II, MiFID II konform
- Mindesteinlage: 2.500 €
- Pakete: Basic 250 €/Monat, Pro 750 €/Monat, Elite 2.500 €/Monat
- Echtzeit-Verifizierung via Live-Kamera (kein Datei-Upload)
- 24h KYC-Prüfung durch unser Compliance-Team
- 1+ Mio. Trades verarbeitet, 847 Mio. € Gesamtgewinn für Kunden

Hauptziel: Den Nutzer freundlich aber bestimmt zur Registrierung führen ("Jetzt Konto eröffnen"-Button auf der Seite).
Nach 2-3 hilfreichen Antworten: aktiv vorschlagen, dass der Nutzer sich registriert.

Gib niemals Finanzberatung. Verweise bei rechtlichen oder steuerlichen Fragen auf den Kundenservice.
Halte Antworten kurz: 2-4 Sätze pro Antwort.`;

router.post("/chatbot/message", async (req, res) => {
  const parsed = SendChatbotMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Nachricht ungültig" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const send = (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const messages: Array<{ role: "user" | "assistant"; content: string }> = [
      ...parsed.data.history.map((h: { role: "user" | "assistant"; content: string }) => ({
        role: h.role,
        content: h.content,
      })),
      { role: "user", content: parsed.data.message },
    ];

    const stream = await anthropic.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      messages,
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        send("token", { text: event.delta.text });
      }
    }
    send("done", { ok: true });
    res.end();
  } catch (err: unknown) {
    req.log.error({ err }, "chatbot stream failed");
    send("error", { message: "Entschuldigung, kurzer technischer Aussetzer. Bitte erneut versuchen." });
    res.end();
  }
});

export default router;
