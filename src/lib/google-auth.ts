import { google } from 'googleapis';

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = process.env.GOOGLE_REDIRECT_URI;

export const createOAuth2Client = () => {
    return new google.auth.OAuth2(
        clientId,
        clientSecret,
        redirectUri
    );
};

export const getGoogleAuthUrl = () => {
    const oauth2Client = createOAuth2Client();
    
    // Scopes needed for Talentmail
    const scopes = [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/gmail.readonly',
        'https://www.googleapis.com/auth/gmail.send',
        'https://www.googleapis.com/auth/gmail.modify',
        'https://www.googleapis.com/auth/gmail.settings.basic',
        'https://www.googleapis.com/auth/documents',
        'https://www.googleapis.com/auth/drive.file'
    ];

    return oauth2Client.generateAuthUrl({
        access_type: 'offline', // crucial for refresh_token
        scope: scopes,
        prompt: 'consent' // force consent screen to ensure refresh_token
    });
};
