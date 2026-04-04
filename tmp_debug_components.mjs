import * as TiptapReact from '@tiptap/react';
import * as Lucide from 'lucide-react';

console.log('--- @tiptap/react ---');
console.log('EditorContent:', !!TiptapReact.EditorContent);
console.log('BubbleMenu:', !!TiptapReact.BubbleMenu);

const iconsToCheck = [
    'Bold', 'Italic', 'Underline', 
    'List', 'ListOrdered', 'Quote', 'Heading1', 'Heading2', 
    'Link', 'Image', 
    'AlignLeft', 'AlignCenter', 'AlignRight',
    'Table', 'Undo', 'Redo', 'Hash',
    'CheckCircle2', 'Sparkles', 'User', 'Info', 'Save'
];

console.log('\n--- lucide-react Icons ---');
iconsToCheck.forEach(name => {
    console.log(`${name}:`, !!Lucide[name]);
});
