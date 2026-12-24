exports.handler = async (event) => {
  const headers = { "Content-Type": "application/json" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: JSON.stringify({error:"Use POST."}) };
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { statusCode: 503, headers, body: JSON.stringify({error:"AI is not configured. Add OPENAI_API_KEY in Netlify environment variables and redeploy."}) };
  try {
    const {prompt} = JSON.parse(event.body || "{}");
    if (!prompt || typeof prompt !== "string") return {statusCode:400,headers,body:JSON.stringify({error:"Enter a question."})};
    const r = await fetch("https://api.openai.com/v1/responses", {
      method:"POST", headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},
      body:JSON.stringify({model:process.env.OPENAI_MODEL || "gpt-4.1-mini",input:prompt.slice(0,12000)})
    });
    const d = await r.json();
    if (!r.ok) return {statusCode:r.status,headers,body:JSON.stringify({error:d.error?.message || "OpenAI request failed."})};
    const answer=(d.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
    return {statusCode:200,headers,body:JSON.stringify({answer:answer || "No text response returned."})};
  } catch(e) { return {statusCode:500,headers,body:JSON.stringify({error:"Function error: "+e.message})}; }
};