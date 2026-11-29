// Shared by the FAQ section and the page's FAQPage JSON-LD.
export const FAQ: { q: string; a: string }[] = [
  { q: 'Do I need Google Search Console?', a: 'For SEO reviews, yes: the agent reads your real clicks, queries and indexing data. Market research works without it, so you can start there.' },
  { q: 'What does the agent change on my site?', a: 'Nothing by default. Supported Search Console actions, such as submitting a sitemap, only run when you approve them. Code and content fixes become tasks with step-by-step instructions.' },
  { q: 'Does it post on Reddit for me?', a: 'Never. It reads public discussions and suggests threads worth answering. You decide what to post, and the report reminds you to disclose your affiliation and follow each subreddit\u2019s rules.' },
  { q: 'How is this different from an SEO audit tool?', a: 'Audit tools give you hundreds of warnings. SeOup reasons over your data, your goal and your history, then gives a short ranked list with the evidence for each item, and keeps checking whether the fixes worked.' },
  { q: 'Which AI model does it use?', a: 'Analysis runs through a configurable model provider through LiteLLM (Groq by default, so other providers can be swapped in). Evidence is compacted before it reaches the model, and counts in reports are computed in code.' },
  { q: 'Can my developer or coding agent use the tasks?', a: 'Yes. Every task includes the evidence, a manual fix and a ready-to-paste prompt for a coding agent. Connect GitHub to file them as issues, or Google Sheets for a shared log.' },
];
