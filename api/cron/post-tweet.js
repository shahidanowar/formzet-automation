const { generateTweet } = require('../../lib/generate-tweet');
const { postToX } = require('../../lib/post-to-x');

/**
 * Vercel Cron Handler — Generates a tweet via Novita AI and posts it directly to X
 * Triggered 3 times daily by Vercel's cron scheduler
 */
module.exports = async function handler(req, res) {
    // Only allow GET (Vercel crons send GET requests)
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Verify the request is from Vercel Cron (production) or allow in development
    const authHeader = req.headers['authorization'];
    const isVercelCron = authHeader === `Bearer ${process.env.CRON_SECRET}`;
    const isDev = process.env.VERCEL_ENV !== 'production' || !process.env.VERCEL_ENV;

    if (!isVercelCron && !isDev) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        console.log('[tweet-bot] Generating tweet via Novita AI...');
        const tweet = await generateTweet();
        console.log(`[tweet-bot] Generated tweet (${tweet.length} chars): ${tweet}`);

        console.log('[tweet-bot] Posting to X...');
        const xResponse = await postToX(tweet);
        console.log(`[tweet-bot] Successfully posted! Tweet ID: ${xResponse.data?.id}`);

        return res.status(200).json({
            success: true,
            tweet,
            tweetId: xResponse.data?.id || null,
            tweetUrl: xResponse.data?.id
                ? `https://x.com/i/status/${xResponse.data.id}`
                : null,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('[tweet-bot] Error:', error.message);
        return res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString(),
        });
    }
};
