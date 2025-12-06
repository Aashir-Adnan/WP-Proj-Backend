const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");
const { Octokit } = require("@octokit/rest");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const github = new Octokit({ auth: process.env.GITHUB_TOKEN });

const ROOT = path.join(__dirname, "../../../");

async function main() {
  const readmePath = path.resolve(ROOT, "Review_Prompt.md");
  if (!fs.existsSync(readmePath)) {
    console.error("❌ Review_Prompt.md not found — cannot apply SOP rules.");
    process.exit(1);
  }

  const sopContent = fs.readFileSync(readmePath, "utf8");

  const pullRef = process.env.GITHUB_REF || "";
  const match = pullRef.match(/refs\/pull\/(\d+)\/merge/);
  const prNumber = match ? match[1] : null;

  if (!prNumber) {
    console.error("❌ No PR number found in context. Exiting.");
    process.exit(1);
  }

  const [owner, repo] = process.env.GITHUB_REPOSITORY.split("/");

  const { data: files } = await github.pulls.listFiles({
    owner,
    repo,
    pull_number: prNumber,
  });

  console.log(`📝 Reviewing ${files.length} changed files in PR #${prNumber}...`);

  const findings = [];

  for (const file of files) {
    const filePath = file.filename;

    // ⛔ Skip unwanted files
    if (
      filePath.endsWith(".yml") ||
      filePath.endsWith(".yaml") ||
      filePath.endsWith(".json") ||
      filePath.endsWith(".md") ||
      filePath.includes("SysScripts/")
    ) {
      console.log(`⚙️ Skipping ${filePath} (ignored pattern).`);
      continue;
    }

    const fullPath = path.resolve(ROOT, filePath);
    if (!fs.existsSync(fullPath)) {
      console.warn(`⚠️ File not found locally: ${filePath}`);
      continue;
    }

    const fileContent = fs.readFileSync(fullPath, "utf8");
    console.log(`🔍 Reviewing ${filePath}...`);

    // ✅ AI prompt to detect violations and suggest inline fixes
    const prompt = `
${sopContent}

You are reviewing a code file for SOP violations.

For each issue you find, respond in *this JSON array format only*:

[
  {
    "line": <line number>,
    "issue": "<short issue summary>",
    "fix": "<one-line fix suggestion>"
  }
]

If no issues exist, respond with "[]".

File: ${filePath}
---
${fileContent}
---
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
    });

    const aiOutput = response.choices[0].message.content.trim();

    if (aiOutput === "[]" || aiOutput.toLowerCase().includes("no issues")) {
      console.log(`✅ ${filePath} — No issues found.`);
      continue;
    }

    let issues;
    try {
      issues = JSON.parse(aiOutput);
    } catch {
      console.warn(`⚠️ Could not parse AI response for ${filePath}:\n${aiOutput}`);
      continue;
    }

    if (!Array.isArray(issues) || issues.length === 0) continue;

    findings.push({ file: filePath, issues });

    // 🧩 Inject inline comments into local file
    const lines = fileContent.split("\n");
    for (const issue of issues) {
      if (issue.line <= lines.length && issue.line > 0) {
        lines[issue.line - 1] += ` // ${issue.fix}`;
      }
    }

    fs.writeFileSync(fullPath, lines.join("\n"));
    console.log(`💬 Inline comments added to ${filePath}`);
  }

  // ✅ Summarize results in PR comment
  if (findings.length === 0) {
    console.log("✅ All files comply with SOPs.");
    return;
  }

  const summary = findings
    .map(f => {
      const formattedIssues = f.issues
        .map(i => `- Line ${i.line}: ${i.issue} → **Fix:** ${i.fix}`)
        .join("\n");
      return `### 🧾 File: \`${f.file}\`\n${formattedIssues}`;
    })
    .join("\n\n");

  const commentBody = `
## 🤖 AI SOP Review Summary
Automated review detected potential issues according to \`Review_Prompt.md\`.

${summary}

> _This is an AI-assisted compliance review. Please verify fixes before merging._
`;

  await github.issues.createComment({
    owner,
    repo,
    issue_number: prNumber,
    body: commentBody,
  });

  console.log("💬 Review summary posted to PR.");
}

main().catch(console.error);
