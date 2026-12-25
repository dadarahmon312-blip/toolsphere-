export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/ai") {
      if (request.method !== "POST") {
        return json({ error: "Use POST for AI requests." }, 405);
      }
      if (!env.OPENAI_API_KEY) {
        return json({ error: "AI is not configured yet. Add the OPENAI_API_KEY secret to this Worker." }, 503);
      }
      try {
        const body = await request.json();
        const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
        if (!prompt) return json({ error: "Please enter a prompt." }, 400);
        if (prompt.length > 12000) return json({ error: "Please keep your prompt under 12,000 characters." }, 400);

        const response = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: env.OPENAI_MODEL || "gpt-4.1-mini",
            input: prompt
          })
        });
        const data = await response.json();
        if (!response.ok) {
          return json({ error: data.error?.message || "The AI provider request failed." }, response.status);
        }
        const answer = (data.output || [])
          .flatMap(item => item.content || [])
          .filter(item => item.type === "output_text")
          .map(item => item.text)
          .join("\n");
        return json({ answer: answer || "No text response was returned." });
      } catch (error) {
        return json({ error: "Could not process the AI request. Please try again." }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
