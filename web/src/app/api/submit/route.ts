import { NextRequest, NextResponse } from "next/server";
import { candidatureSchema } from "@/lib/validation";

// Le multipart form data exige le runtime nodejs (par défaut dans l'App Router pour le SSR, mais on le force par sécurité).
export const runtime = "nodejs";

const checkMagicBytesPDF = async (file: File) => {
  const arr = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const header = Array.from(arr).map((b) => String.fromCharCode(b)).join("");
  return header === "%PDF";
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    const rawData = {
      nom: formData.get("nom"),
      email: formData.get("email"),
      telephone: formData.get("telephone") || undefined,
      poste: formData.get("poste"),
      message: formData.get("message") || undefined,
      website: formData.get("website") || undefined,
      cv: formData.get("cv"),
      lettre: formData.get("lettre"),
    };

    const parsed = candidatureSchema.safeParse(rawData);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { website, nom, email, telephone, poste, message, cv, lettre } = parsed.data;

    // Honeypot check - si rempli, on feint le succès
    if (website) {
      return NextResponse.json({ ok: true, nom, poste });
    }

    // Sanitize text fields
    const sanitizedNom = nom.trim();
    const sanitizedEmail = email.trim();
    const sanitizedTelephone = telephone?.trim();
    const sanitizedMessage = message?.trim();

    // Magic bytes validation
    const cvValid = await checkMagicBytesPDF(cv);
    const lettreValid = await checkMagicBytesPDF(lettre);

    if (!cvValid || !lettreValid) {
      return NextResponse.json(
        { ok: false, error: "Le fichier ne semble pas être un PDF valide" },
        { status: 400 }
      );
    }

    // Forwarding vers n8n (JSON base64 + X-API-Key — contrat webhook RH v11)
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    const apiKey = process.env.N8N_WEBHOOK_API_KEY;
    if (!webhookUrl) {
      console.error("N8N_WEBHOOK_URL is not defined");
      return NextResponse.json(
        { ok: false, error: "Problème technique, réessayez dans quelques instants" },
        { status: 502 }
      );
    }

    const toBase64 = async (file: File) => {
      const buf = Buffer.from(await file.arrayBuffer());
      return buf.toString("base64");
    };

    const payload = {
      nom: sanitizedNom,
      email: sanitizedEmail,
      telephone: sanitizedTelephone || "",
      poste,
      message: sanitizedMessage || "",
      cv_base64: await toBase64(cv),
      lettre_base64: await toBase64(lettre),
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 120s — extraction IA + analyse

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (apiKey) headers["X-API-Key"] = apiKey;

      const n8nRes = await fetch(webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!n8nRes.ok) {
        const errBody = await n8nRes.text().catch(() => "");
        throw new Error(`N8N responded with ${n8nRes.status}: ${errBody.slice(0, 200)}`);
      }

      const n8nJson = await n8nRes.json().catch(() => ({}));
      return NextResponse.json({
        ok: true,
        nom: sanitizedNom,
        poste,
        score: n8nJson.score,
        recommendation: n8nJson.recommendation,
      });
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === "AbortError") {
        return NextResponse.json(
          { ok: false, error: "Le service met du temps à répondre, réessayez" },
          { status: 504 } // Gateway Timeout
        );
      }
      console.error("Error forwarding to n8n:", error);
      return NextResponse.json(
        { ok: false, error: "Problème technique, réessayez dans quelques instants" },
        { status: 502 } // Bad Gateway
      );
    }
  } catch (error) {
    console.error("Error processing form:", error);
    return NextResponse.json(
      { ok: false, error: "Une erreur est survenue lors du traitement de la requête." },
      { status: 500 }
    );
  }
}
