import { systemSettingsApi } from './src/lib/database';

async function checkSettings() {
    try {
        const settings = await systemSettingsApi.getByType('SYSTEM');
        console.log("Current SYSTEM settings:", JSON.stringify(settings, null, 2));
    } catch (e) {
        console.error(e);
    }
}

checkSettings();
