const fs = require("fs");
const path = require("path");
const axios = require("axios");
const OpenAI = require("openai");
const glob = require("glob");

(async () => {
    const githubEvent = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
    const commentBody = githubEvent.comment.body.trim();
    const issueUrl = githubEvent.issue.comments_url;
    const repo = process.env.GITHUB_REPOSITORY;
    const ROOT = process.cwd();

    if (!commentBody.includes("!invoke")) {
        console.log("No !invoke found — skipping.");
        process.exit(0);
    }

    // now match folder | file | string
    const contextMatch = commentBody.match(/context:\s*(folder|file|string):\s*\[([^\]]+)\]/i);
    let contextType, contextPath;
    if (contextMatch) {
        contextType = contextMatch[1].toLowerCase();
        contextPath = contextMatch[2];
    } else {
        console.log("No context path specified — using README.md");
        contextType = "file";
        contextPath = "ReadMe.md";
    }

    let content = "";

    try {
        if (contextType === "folder") {
            const files = glob.sync(`${contextPath}/**/*.{js,ts,json,py,jsx,tsx}`, { nodir: true });
            for (const file of files) {
                content += `\n\n--- FILE: ${file} ---\n${fs.readFileSync(file, "utf8")}`;
            }
        } else if (contextType === "file") {
            content = fs.readFileSync(path.resolve(ROOT, contextPath), "utf8");
        } else if (contextType === "string") {
            content = contextPath;
        }
    } catch (err) {
        content = `⚠️ Could not read the provided context path: ${contextPath}\nError: ${err.message}`;
        process.exit(1);
    }
    content = fs.readFileSync(path.resolve(ROOT, "ReadMe.md"), "utf8") + context;
    console.log(`Context type: ${contextType}`);
    console.log(`Context value: ${contextPath}`);
    console.log("Preview of content:\n", content.slice(0, 200));

    const prompt = `
You are an AI assistant integrated into a GitHub repository: "${repo}".
A user invoked you with the following request:

${commentBody}

You have been given access to this repository context. Stick STRICTLY to it when formulating your response. 
Do NOT make up any information or refer to anything outside this context.

Context Type: ${contextType.toUpperCase()}
Context Source: ${contextPath}

Relevant code content:
${content.slice(0, 12000)}  # safeguard against token limits

Your job:
- Diagnose or fix the issue described.
- If an API key mismatch or data inconsistency is mentioned, analyze the expected vs actual structure.
- Suggest code changes or reasoning based on the provided files or snippet.

Return an incredibly concise, useful answer with code snippets if appropriate.
`;

    try {
        const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        const completion = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.5,
        });

        const aiResponse = completion.choices[0].message.content;

        await axios.post(
            issueUrl,
            { body: `🤖 **AI Agent Response (context: ${contextType}: ${contextPath})**\n\n${aiResponse}` },
            { headers: { Authorization: `token ${process.env.GITHUB_TOKEN}` } }
        );

        console.log("AI response posted successfully!");
    } catch (err) {
        console.error("Error during AI invocation:", err.message);
        await axios.post(
            issueUrl,
            { body: `⚠️ AI Agent encountered an error:\n\n${err.message}` },
            { headers: { Authorization: `token ${process.env.GITHUB_TOKEN}` } }
        );
    }
})();
