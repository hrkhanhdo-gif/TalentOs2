import * as TablePkg from '@tiptap/extension-table';
import * as StarterKitPkg from '@tiptap/starter-kit';
import * as ReactPkg from '@tiptap/react';

console.log('--- Table Pkg ---');
console.log('Keys:', Object.keys(TablePkg));
console.log('Default exists:', !!TablePkg.default);

console.log('\n--- StarterKit Pkg ---');
console.log('Keys:', Object.keys(StarterKitPkg));

console.log('\n--- React Pkg ---');
console.log('Keys:', Object.keys(ReactPkg));
