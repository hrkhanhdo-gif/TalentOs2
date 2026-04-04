
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

function getEnv() {
    const envPath = path.resolve(process.cwd(), '.env.local');
    const content = fs.readFileSync(envPath, 'utf8');
    const env = {};
    content.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            env[key.trim()] = value.trim();
        }
    });
    return env;
}

const env = getEnv();
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkStorage() {
    console.log("Verifying Supabase Storage buckets...");
    const { data, error } = await supabase.storage.listBuckets();

    if (error) {
        console.error("Error listing buckets:", error.message);
    } else {
        const bucketNames = data.map(b => b.name);
        console.log("Buckets found:", bucketNames);
        if (bucketNames.includes('candidates_cv')) {
            console.log("SUCCESS: 'candidates_cv' bucket is ready.");
        } else {
            console.log("FAILURE: 'candidates_cv' bucket NOT found.");
        }
    }
}

checkStorage();
