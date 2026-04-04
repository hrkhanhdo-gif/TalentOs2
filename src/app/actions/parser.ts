'use server';

// @ts-ignore
import pdf from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';

export async function parseFileToText(fileUrl: string): Promise<string> {
    try {
        const response = await fetch(fileUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch file from: ${fileUrl} (Status: ${response.status})`);
        }
        const buffer = await response.arrayBuffer();
        const nodeBuffer = Buffer.from(buffer);

        if (fileUrl.toLowerCase().endsWith('.pdf')) {
            const data = await pdf(nodeBuffer);
            return data.text;
        } else if (fileUrl.toLowerCase().endsWith('.docx')) {
            const result = await mammoth.extractRawText({ buffer: nodeBuffer });
            return result.value;
        } else {
            console.log("Parsing as plain text for:", fileUrl);
            return nodeBuffer.toString('utf-8');
        }
    } catch (error) {
        console.error("CRITICAL PARSER ERROR:", error);
        throw error;
    }
}
