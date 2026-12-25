TOOLSPHERE - CLOUDFLARE WORKER BUILD

Project contents:
- public/index.html: ToolSphere website
- src/index.js: Cloudflare Worker API route for /api/ai
- wrangler.jsonc: Cloudflare Worker + static assets configuration
- package.json: Wrangler deployment dependency

IMPORTANT SECURITY:
Never put the OpenAI API key in public/index.html, GitHub, or any public file.
After this project is deployed as a Worker, add a Worker secret named OPENAI_API_KEY in the Worker's Settings > Variables and Secrets (or use Cloudflare's secret configuration for that Worker).
Optional non-secret variable: OPENAI_MODEL (default gpt-4.1-mini).

The API endpoint is POST /api/ai with JSON {"prompt":"..."}.
OpenAI API usage is billed separately from ChatGPT.
