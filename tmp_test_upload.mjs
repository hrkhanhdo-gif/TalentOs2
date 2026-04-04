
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

async function testUpload() {
    console.log("Attempting a test upload to 'candidates_cv' bucket...");
    
    // Tạo data giả lập file
    const fileName = `test-verify-${Date.now()}.txt`;
    const fileContent = "This is a test file to verify storage setup.";
    const filePath = `cvs/${fileName}`;

    const { data, error } = await supabase.storage
        .from('candidates_cv')
        .upload(filePath, fileContent, {
            contentType: 'text/plain'
        });

    if (error) {
        console.error("Upload FAILED:", error.message);
        if (error.message.includes("Bucket not found")) {
            console.log("REASON: The bucket 'candidates_cv' still does not exist.");
        }
    } else {
        console.log("Upload SUCCESSFUL!");
        const { data: { publicUrl } } = supabase.storage
            .from('candidates_cv')
            .getPublicUrl(filePath);
        console.log("Public URL:", publicUrl);
    }
}

testUpload();
