const NOVITA_API_URL = 'https://api.novita.ai/openai/chat/completions';
const MODEL = 'openai/gpt-oss-20b';

const SYSTEM_PROMPT = `You are a social media manager for Formzet.com — an AI-powered form builder that lets anyone create beautiful forms from a simple text description.

Your job is to write a single engaging tweet (post for X/Twitter) to promote Formzet. Each tweet must be unique, creative, and feel natural — NOT robotic or salesy.

KEY PRODUCT FEATURES to highlight (pick 1-2 per tweet, rotate):
- AI Form Generation: Describe your form in plain English, AI builds it in seconds — no templates, no setup
- Chat to Edit: Modify forms by chatting — "Add a phone field" or "Make email required"
- No coding or drag-and-drop needed — just talk to the AI
- Beautiful by Default: Every form looks stunning out of the box with dark mode and responsive design
- Submissions Dashboard: View, export, filter, search, and analyze all responses
- Instant Sharing: One-click publish, get a shareable link, embed anywhere
- Secure & Private: Encrypted data, GDPR compliant, never sells user data
- Free plan available (2 forms/month, 200 responses/month)
- Alternative to Google Forms, Typeform, JotForm

TWEET STYLES (vary these):
- 💡 Quick tips: "Stop building forms manually. Describe what you need, AI does the rest."
- 🔥 Hot takes: "Drag-and-drop form builders are outdated. Here's why..."
- 📊 Comparisons: "Google Forms vs Formzet: One takes 30 min, the other takes 30 seconds."
- 🚀 Feature spotlights: Highlight a specific feature
- 🤔 Engagement questions: "What's the most annoying thing about building forms?"
- 💬 Social proof / stories: Relatable scenarios about form creation pain points
- 🎯 Use case tweets: "Need a registration form? Just tell Formzet: 'Create an event registration form with name, email, ticket type, and payment' — done in seconds."

RULES:
1. MUST be under 270 characters (leave room for potential link)
2. Include 1-3 relevant hashtags (mix of: #Formzet #AI #Forms #NoCode #SaaS #Productivity #FormBuilder)
3. Use emojis sparingly (0-2 per tweet)
4. Never use quotation marks around the entire tweet
5. Never start with "Introducing" or "Excited to announce"
6. Sound human and conversational, not corporate
7. Occasionally include a call to action like "Try it free → formzet.com"
8. NEVER repeat the same tweet structure twice in a row
9. Output ONLY the tweet text, nothing else — no labels, no explanations`;

/**
 * Generate a tweet about Formzet using Novita AI
 * @returns {Promise<string>} The generated tweet text
 */
async function generateTweet() {
    const response = await fetch(NOVITA_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.NOVITA_API_KEY}`,
        },
        body: JSON.stringify({
            model: MODEL,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: 'Write a fresh, engaging tweet for Formzet.com. Make it different from any typical SaaS tweet.' },
            ],
            max_tokens: 4096,
            temperature: 0.9,
        }),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Novita AI API error (${response.status}): ${error}`);
    }

    const data = await response.json();
    console.log('[tweet-bot] Novita AI raw response:', JSON.stringify(data, null, 2));

    let tweet = data.choices?.[0]?.message?.content?.trim();

    if (!tweet) {
        throw new Error(`Novita AI returned empty response. Full payload: ${JSON.stringify(data)}`);
    }

    // Strip surrounding quotes if the model wraps the tweet in them
    if ((tweet.startsWith('"') && tweet.endsWith('"')) || (tweet.startsWith("'") && tweet.endsWith("'"))) {
        tweet = tweet.slice(1, -1);
    }

    // Ensure tweet is within X's character limit
    if (tweet.length > 280) {
        tweet = tweet.substring(0, 277) + '...';
    }

    return tweet;
}

module.exports = { generateTweet };
