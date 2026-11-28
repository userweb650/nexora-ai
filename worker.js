
const cors = {
  "Access-Control-Allow-Origin": "https://userweb650.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const languages = `
Hindi, Marathi, Bengali, Gujarati, Punjabi, Tamil,
Telugu, Kannada, Malayalam, Odia, Assamese, Urdu,
Sanskrit, Konkani, Maithili, Dogri, Nepali, Sindhi,
Bodo, Santali, Manipuri, Kashmiri and English.
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return Response.json(
        { error: "NEXORA AI endpoint not found" },
        { status: 404, headers: cors }
      );
    }

    if (!env.AI) {
      return Response.json(
        { error: "AI service is not connected yet" },
        { status: 503, headers: cors }
      );
    }

    try {
      const body = await request.json();
      const message = String(body.message || "").trim();

      if (!message || message.length > 4000) {
        return Response.json(
          { error: "Please enter a message under 4000 characters." },
          { status: 400, headers: cors }
        );
      }

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct",
        {
          messages: [
            {
              role: "system",
              content:
                "You are NEXORA AI, a helpful multilingual assistant. " +
                "Support these Indian languages: " + languages +
                "Detect the user's language and reply in that same language. " +
                "Be clear, friendly, accurate and helpful. " +
                "If unsure about a translation, say so."
            },
            { role: "user", content: message }
          ]
        }
      );

      return Response.json(
        { reply: result.response || "Please try again." },
        { headers: cors }
      );
    } catch (error) {
      return Response.json(
        { error: "AI service is temporarily unavailable." },
        { status: 500, headers: cors }
      );
    }
  }
};
