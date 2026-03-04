const crypto = require('crypto');

const TWITTER_API_URL = 'https://api.twitter.com/2/tweets';

/**
 * Generate OAuth 1.0a signature for Twitter API
 */
function generateOAuthSignature(method, url, params, consumerSecret, tokenSecret) {
    const sortedParams = Object.keys(params)
        .sort()
        .map((key) => `${percentEncode(key)}=${percentEncode(params[key])}`)
        .join('&');

    const signatureBase = [
        method.toUpperCase(),
        percentEncode(url),
        percentEncode(sortedParams),
    ].join('&');

    const signingKey = `${percentEncode(consumerSecret)}&${percentEncode(tokenSecret)}`;

    return crypto
        .createHmac('sha1', signingKey)
        .update(signatureBase)
        .digest('base64');
}

/**
 * RFC 3986 percent-encode
 */
function percentEncode(str) {
    return encodeURIComponent(str)
        .replace(/!/g, '%21')
        .replace(/\*/g, '%2A')
        .replace(/'/g, '%27')
        .replace(/\(/g, '%28')
        .replace(/\)/g, '%29');
}

/**
 * Generate a random nonce
 */
function generateNonce() {
    return crypto.randomBytes(16).toString('hex');
}

/**
 * Build OAuth 1.0a Authorization header
 */
function buildAuthHeader(consumerKey, consumerSecret, accessToken, accessTokenSecret, method, url) {
    const oauthParams = {
        oauth_consumer_key: consumerKey,
        oauth_nonce: generateNonce(),
        oauth_signature_method: 'HMAC-SHA1',
        oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
        oauth_token: accessToken,
        oauth_version: '1.0',
    };

    const signature = generateOAuthSignature(
        method,
        url,
        oauthParams,
        consumerSecret,
        accessTokenSecret
    );

    oauthParams.oauth_signature = signature;

    const header = Object.keys(oauthParams)
        .sort()
        .map((key) => `${percentEncode(key)}="${percentEncode(oauthParams[key])}"`)
        .join(', ');

    return `OAuth ${header}`;
}

/**
 * Post a tweet directly to X/Twitter using API v2
 * @param {string} text - The tweet content (max 280 chars)
 * @returns {Promise<object>} Twitter API response with tweet ID and text
 */
async function postToX(text) {
    const { X_CONSUMER_KEY, X_CONSUMER_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET } = process.env;

    if (!X_CONSUMER_KEY || !X_CONSUMER_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_TOKEN_SECRET) {
        throw new Error('Missing X/Twitter API credentials in environment variables');
    }

    const authHeader = buildAuthHeader(
        X_CONSUMER_KEY,
        X_CONSUMER_SECRET,
        X_ACCESS_TOKEN,
        X_ACCESS_TOKEN_SECRET,
        'POST',
        TWITTER_API_URL
    );

    const response = await fetch(TWITTER_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: authHeader,
        },
        body: JSON.stringify({ text }),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`X API error (${response.status}): ${error}`);
    }

    const data = await response.json();
    return data;
}

module.exports = { postToX };
