import React, { useCallback, useState } from 'react';
import { useEditor, EditorContent, Extension } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import { StarterKit } from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Underline as TiptapUnderline } from '@tiptap/extension-underline';
import { Link } from '@tiptap/extension-link';
import { Image } from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableRow } from '@tiptap/extension-table-row';
import { TextAlign } from '@tiptap/extension-text-align';
import { BubbleMenu as BubbleMenuExtension } from '@tiptap/extension-bubble-menu';
import { FontFamily } from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { Typography } from '@tiptap/extension-typography';
import { CharacterCount } from '@tiptap/extension-character-count';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';

import { 
    Bold, Italic, Underline as UnderlineIcon, 
    List, ListOrdered, Heading1, Heading2, 
    Link as LinkIcon, Image as ImageIcon, 
    AlignLeft, AlignCenter, AlignRight, AlignJustify,
    Table as TableIcon, Undo, Redo, 
    Sparkles, Save,
    Strikethrough,
    Highlighter, ChevronDown, 
    MoreHorizontal,
    Maximize, Minimize, Columns,
    Table2, Printer,
    Search, FileText, Edit3, Eye, FilePlus, 
    FolderOpen, Copy, Trash2, Settings,
    ALargeSmall, ListChecks,
    Indent, Outdent, ChevronRight, Star, 
    CornerUpLeft, CornerUpRight, PaintRoller,
    Type, PlusSquare, Info, Languages
} from 'lucide-react';

interface SmartEditorProps {
    content: string;
    onChange: (html: string) => void;
    title: string;
    onSave?: () => void;
    candidateData?: any;
}

// Custom Font Size Extension
const FontSize = TextStyle.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            fontSize: {
                default: null,
                parseHTML: element => element.style.fontSize?.replace(/['"]+/g, ''),
                renderHTML: attributes => {
                    if (!attributes.fontSize) return {};
                    return { style: `font-size: ${attributes.fontSize}` };
                },
            },
        }
    },
});

// Custom Line Height Extension
const LineHeight = Extension.create({
    name: 'lineHeight',
    addOptions() {
        return {
            types: ['paragraph', 'heading'],
            defaultLineHeight: '1.8',
        };
    },
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    lineHeight: {
                        default: this.options.defaultLineHeight,
                        parseHTML: element => element.style.lineHeight || this.options.defaultLineHeight,
                        renderHTML: attributes => {
                            if (!attributes.lineHeight) return {};
                            return { style: `line-height: ${attributes.lineHeight}` };
                        },
                    },
                },
            },
        ];
    },
    addCommands() {
        return {
            setLineHeight: (lineHeight: string) => ({ commands }) => {
                return this.options.types.every(type => commands.updateAttributes(type, { lineHeight }));
            },
        };
    },
});

export function SmartEditor({ content, onChange, title, onSave, candidateData }: SmartEditorProps) {
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const [showRuler, setShowRuler] = useState(true);
    const [fontSize, setFontSize] = useState(12);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
            Placeholder.configure({ placeholder: 'Bắt đầu soạn thảo văn bản chuyên nghiệp của bạn...' }),
            TiptapUnderline,
            Link.configure({ openOnClick: false }),
            Image,
            Table.configure({ resizable: true }),
            TableRow, TableHeader, TableCell,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            BubbleMenuExtension,
            TextStyle, FontSize, FontFamily, Color, 
            Highlight.configure({ multicolor: true }),
            Subscript, Superscript, Typography, CharacterCount,
            TaskList, TaskItem.configure({ nested: true }),
            LineHeight,
        ],
        content: content,
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
        editorProps: {
            attributes: {
                class: 'prose-editor focus:outline-none min-h-[1056px] p-[2cm] bg-white shadow-2xl mx-auto border border-slate-200',
            },
        },
    });

    const addImage = useCallback(() => {
        const url = window.prompt('URL hình ảnh:');
        if (url && editor) editor.chain().focus().setImage({ src: url }).run();
    }, [editor]);

    const setLink = useCallback(() => {
        const url = window.prompt('URL liên kết:');
        if (url && editor) editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }, [editor]);

    if (!editor) return null;

    const MenuDropdown = ({ label, items }: { label: string, items: any[] }) => (
        <div className="relative group">
            <button 
                className={`px-3 py-1 text-[13px] hover:bg-slate-100 rounded transition-colors ${activeMenu === label ? 'bg-slate-100' : ''}`}
                onMouseEnter={() => activeMenu && setActiveMenu(label)}
                onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === label ? null : label); }}
            >
                {label}
            </button>
            {activeMenu === label && (
                <div className="absolute top-full left-0 w-64 bg-white border border-slate-200 shadow-2xl py-2 z-50 rounded-lg animate-in fade-in slide-in-from-top-2 duration-200">
                    {items.map((item, idx) => item.type === 'separator' ? (
                        <div key={idx} className="h-px bg-slate-100 my-1 mx-4" />
                    ) : (
                        <div key={idx} className="relative group/sub">
                            <button
                                onClick={(e) => { 
                                    if (item.action) {
                                        e.stopPropagation();
                                        item.action(); 
                                        setActiveMenu(null); 
                                    }
                                }}
                                className={`w-full px-4 py-1.5 text-left text-[13px] hover:bg-primary hover:text-white flex items-center justify-between group/item transition-colors ${item.items ? 'cursor-default' : ''}`}
                            >
                                <span className="flex items-center gap-3">
                                    {item.icon && <item.icon size={14} className="group-hover/item:text-white text-slate-400" />}
                                    {item.label}
                                </span>
                                <span className="flex items-center gap-2">
                                    {item.shortcut && <span className="text-[10px] text-slate-400 group-hover/item:text-white/70">{item.shortcut}</span>}
                                    {item.items && <ChevronRight size={12} className="text-slate-400 group-hover/item:text-white" />}
                                </span>
                            </button>
                            {item.items && (
                                <div className="absolute top-0 left-full w-48 bg-white border border-slate-200 shadow-2xl py-2 hidden group-hover/sub:block rounded-lg -ml-1">
                                    {item.items.map((sub: any, sIdx: number) => (
                                        <button
                                            key={sIdx}
                                            onClick={(e) => { e.stopPropagation(); sub.action?.(); setActiveMenu(null); }}
                                            className="w-full px-4 py-1.5 text-left text-[13px] hover:bg-primary hover:text-white flex items-center justify-between group/sitem transition-colors"
                                        >
                                            {sub.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const ToolbarIcon = ({ icon: Icon, onClick, isActive, title, disabled }: any) => (
        <button
            onClick={onClick}
            title={title}
            disabled={disabled}
            className={`p-1.5 rounded transition-colors ${isActive ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-100'} ${disabled ? 'opacity-30 cursor-not-allowed' : ''}`}
        >
            <Icon size={16} />
        </button>
    );

    return (
        <div className="flex flex-col h-full bg-[#f8f9fa] font-sans overflow-hidden" onClick={() => setActiveMenu(null)}>
            {/* GOOGLE DOCS HEADER */}
            <div className="bg-white border-b border-slate-200 z-40">
                <div className="flex items-center gap-4 px-4 py-2">
                    <div className="p-2 bg-blue-600 rounded-lg text-white shadow-blue-200 shadow-lg">
                        <FileText size={24} />
                    </div>
                    <div className="flex flex-col flex-1">
                        <div className="flex items-center gap-2">
                            <input 
                                id="doc-title-input"
                                defaultValue={title}
                                className="text-lg font-medium text-slate-700 hover:border-slate-300 border border-transparent px-2 py-0.5 rounded focus:border-blue-500 outline-none bg-transparent max-w-[400px]"
                            />
                            <Star size={16} className="text-slate-400 hover:text-yellow-400 cursor-pointer" />
                        </div>
                        <div className="flex items-center gap-1 -mt-0.5">
                            <MenuDropdown label="Tệp" items={[
                                { label: 'Mới', icon: FilePlus, shortcut: 'Ctrl+N', action: () => editor.commands.setContent('') },
                                { label: 'Mở', icon: FolderOpen, shortcut: 'Ctrl+O' },
                                { label: 'Tạo bản sao', icon: Copy },
                                { type: 'separator' },
                                { label: 'Tải xuống', icon: Save, action: onSave },
                                { label: 'Đổi tên', icon: Edit3, action: () => document.getElementById('doc-title-input')?.focus() },
                                { label: 'Di chuyển vào thùng rác', icon: Trash2 },
                                { type: 'separator' },
                                { label: 'Thiết lập trang', icon: Settings },
                                { label: 'In', icon: Printer, shortcut: 'Ctrl+P', action: () => window.print() }
                            ]} />
                            <MenuDropdown label="Chỉnh sửa" items={[
                                { label: 'Hoàn tác', icon: CornerUpLeft, shortcut: 'Ctrl+Z', action: () => editor.chain().focus().undo().run() },
                                { label: 'Làm lại', icon: CornerUpRight, shortcut: 'Ctrl+Y', action: () => editor.chain().focus().redo().run() },
                                { type: 'separator' },
                                { label: 'Cắt', shortcut: 'Ctrl+X' },
                                { label: 'Sao chép', shortcut: 'Ctrl+C' },
                                { label: 'Dán', shortcut: 'Ctrl+V' },
                            ]} />
                            <MenuDropdown label="Xem" items={[
                                { label: 'Chế độ chỉnh sửa', icon: Edit3 },
                                { label: 'Chế độ xem', icon: Eye },
                                { type: 'separator' },
                                { label: 'Hiển thị thước đo', action: () => setShowRuler(!showRuler) },
                                { label: 'Toàn màn hình', action: () => document.documentElement.requestFullscreen() },
                            ]} />
                            <MenuDropdown label="Chèn" items={[
                                { label: 'Hình ảnh', icon: ImageIcon, action: addImage },
                                { label: 'Bảng', icon: Table2, action: () => editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run() },
                                { label: 'Đường kẻ ngang', action: () => editor.chain().focus().setHorizontalRule().run() },
                                { label: 'Ngắt trang', action: () => editor.chain().focus().setHardBreak().run() },
                                { label: 'Số trang' },
                                { label: 'Đường liên kết', icon: LinkIcon, action: setLink }
                            ]} />
                            <MenuDropdown label="Định dạng" items={[
                                { 
                                    label: 'Văn bản', 
                                    icon: Type,
                                    items: [
                                        { label: 'Đậm (Bold)', action: () => editor.chain().focus().toggleBold().run() },
                                        { label: 'Nghiêng (Italic)', action: () => editor.chain().focus().toggleItalic().run() },
                                        { label: 'Gạch chân (Underline)', action: () => editor.chain().focus().toggleUnderline().run() },
                                        { label: 'Gạch ngang', action: () => editor.chain().focus().toggleStrike().run() },
                                    ]
                                },
                                { label: 'Kiểu đoạn' },
                                { label: 'Căn chỉnh' },
                                { label: 'Giãn cách dòng', action: () => {
                                    const lh = window.prompt('Giãn cách dòng (1.0, 1.15, 1.5, 2.0):', '1.8');
                                    if (lh) (editor.chain().focus() as any).setLineHeight(lh).run();
                                }},
                                { type: 'separator' },
                                { label: 'Xóa định dạng', action: () => editor.chain().focus().unsetAllMarks().run() }
                            ]} />
                            <MenuDropdown label="Công cụ" items={[
                                { label: 'Kiểm tra chính tả', icon: Search },
                                { label: 'Số từ', action: () => alert(`Thống kê văn bản:\n- Ký tự: ${editor.storage.characterCount.characters()}\n- Từ (ước tính): ${Math.round(editor.storage.characterCount.characters() / 5)}`) }
                            ]} />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                         <div className="flex -space-x-2">
                             {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold">U{i}</div>)}
                         </div>
                         <button className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-blue-200 transition-colors">
                            <PlusSquare size={16} /> Chia sẻ
                         </button>
                    </div>
                </div>

                {/* DENSE TOOLBAR */}
                <div className="bg-[#edf2fa] mx-4 mb-2 p-1 rounded-full flex items-center gap-0.5 shadow-sm border border-slate-200/50">
                    <div className="flex items-center border-r border-slate-300 pr-1 gap-0.5">
                         <ToolbarIcon icon={Search} title="Tìm kiếm" />
                         <ToolbarIcon onClick={() => editor.chain().focus().undo().run()} icon={Undo} title="Hoàn tác" />
                         <ToolbarIcon onClick={() => editor.chain().focus().redo().run()} icon={Redo} title="Làm lại" />
                         <ToolbarIcon icon={Printer} title="In" onClick={() => window.print()} />
                         <ToolbarIcon icon={PaintRoller} title="Sao chép định dạng" />
                    </div>
                    
                    <div className="flex items-center border-r border-slate-300 px-1 gap-1">
                        <select className="bg-transparent text-[11px] font-medium outline-none px-2 py-1 hover:bg-slate-200 rounded cursor-pointer">
                            <option>100%</option>
                            <option>75%</option>
                            <option>150%</option>
                        </select>
                        <div className="w-px h-6 bg-slate-300 mx-1"></div>
                        <select 
                            onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
                            className="bg-transparent text-[12px] font-medium outline-none px-2 py-1 hover:bg-slate-200 rounded cursor-pointer min-w-[120px]"
                        >
                            <option value="Inter">Inter</option>
                            <option value="Roboto">Roboto</option>
                            <option value="'Times New Roman', serif">Times New Roman</option>
                            <option value="Arial">Arial</option>
                        </select>
                    </div>

                    <div className="flex items-center border-r border-slate-300 px-1 gap-1">
                         <button 
                            onClick={() => { const s = Math.max(8, fontSize - 1); setFontSize(s); editor.chain().focus().setMark('textStyle', { fontSize: `${s}pt` }).run(); }}
                            className="w-6 h-6 flex items-center justify-center hover:bg-slate-200 rounded text-slate-600 font-bold"
                         >-</button>
                         <input 
                            value={fontSize}
                            onChange={(e) => { const s = parseInt(e.target.value) || 12; setFontSize(s); editor.chain().focus().setMark('textStyle', { fontSize: `${s}pt` }).run(); }}
                            className="w-8 h-6 bg-white border border-slate-300 text-[12px] text-center rounded outline-none" 
                         />
                         <button 
                            onClick={() => { const s = Math.min(72, fontSize + 1); setFontSize(s); editor.chain().focus().setMark('textStyle', { fontSize: `${s}pt` }).run(); }}
                            className="w-6 h-6 flex items-center justify-center hover:bg-slate-200 rounded text-slate-600 font-bold"
                         >+</button>
                    </div>

                    <div className="flex items-center border-r border-slate-300 px-1 gap-0.5">
                        <ToolbarIcon onClick={() => editor.chain().focus().toggleBold().run()} icon={Bold} isActive={editor.isActive('bold')} />
                        <ToolbarIcon onClick={() => editor.chain().focus().toggleItalic().run()} icon={Italic} isActive={editor.isActive('italic')} />
                        <ToolbarIcon onClick={() => editor.chain().focus().toggleUnderline().run()} icon={UnderlineIcon} isActive={editor.isActive('underline')} />
                        <ToolbarIcon onClick={() => { const c = window.prompt('Màu chữ (#000000):'); if (c) editor.chain().focus().setColor(c).run(); }} icon={ALargeSmall} />
                        <ToolbarIcon onClick={() => editor.chain().focus().toggleHighlight().run()} icon={Highlighter} isActive={editor.isActive('highlight')} />
                    </div>

                    <div className="flex items-center border-r border-slate-300 px-1 gap-0.5">
                        <ToolbarIcon icon={LinkIcon} onClick={setLink} isActive={editor.isActive('link')} />
                        <ToolbarIcon icon={ImageIcon} onClick={addImage} />
                        <ToolbarIcon icon={AlignLeft} onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} />
                        <ToolbarIcon icon={AlignCenter} onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} />
                        <ToolbarIcon icon={AlignRight} onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} />
                        <ToolbarIcon icon={AlignJustify} onClick={() => editor.chain().focus().setTextAlign('justify').run()} isActive={editor.isActive({ textAlign: 'justify' })} />
                    </div>

                    <div className="flex items-center gap-0.5 px-1">
                        <ToolbarIcon icon={Columns} title="Giãn cách dòng" onClick={() => {
                             const lh = window.prompt('Giãn cách dòng (1.0, 1.15, 1.5, 2.0):', '1.8');
                             if (lh) (editor.chain().focus() as any).setLineHeight(lh).run();
                        }} />
                        <ToolbarIcon icon={ListChecks} onClick={() => editor.chain().focus().toggleTaskList().run()} isActive={editor.isActive('taskList')} />
                        <ToolbarIcon icon={List} onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} />
                        <ToolbarIcon icon={ListOrdered} onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} />
                        <ToolbarIcon icon={Outdent} onClick={() => editor.chain().focus().sinkListItem('listItem').run()} />
                        <ToolbarIcon icon={Indent} onClick={() => editor.chain().focus().liftListItem('listItem').run()} />
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex overflow-hidden">
                {/* RULER & CANVAS */}
                <div className="flex-1 relative overflow-auto custom-scrollbar bg-[#f8f9fa] pt-8 flex flex-col items-center">
                    {/* Vertical Ruler Mockup */}
                    {showRuler && (
                        <div className="fixed left-[calc(50%-450px-32px)] top-[140px] bottom-0 w-8 border-r border-slate-200 bg-[#f8f9fa] lg:flex flex-col items-center hidden pointer-events-none opacity-40">
                            {[...Array(10)].map((_, i) => (
                                <div key={i} className="flex flex-col items-center w-full py-4 border-b border-slate-200">
                                    <span className="text-[8px] font-bold text-slate-400">{i + 1}</span>
                                    <div className="w-0.5 h-1 bg-slate-300"></div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Editor Canvas (A4 Sheet Shadow) */}
                    <div className="w-full max-w-[816px] min-h-[1056px] mb-20 bg-white shadow-[0_0_10px_rgba(0,0,0,0.1),0_10px_30px_rgba(0,0,0,0.05)] origin-top animate-in zoom-in-95 duration-500">
                         <div className="absolute top-0 left-0 right-0 h-10 border-b border-slate-100/50 bg-slate-50/10 pointer-events-none" />
                         <EditorContent editor={editor} />
                    </div>
                </div>

                {/* RIGHT SIDEBAR (Smart Tokens) */}
                <div className="w-72 bg-white border-l border-slate-200 p-6 flex flex-col gap-6 lg:flex hidden animate-in slide-in-from-right duration-500">
                    <div className="flex items-center justify-between">
                         <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Sparkles size={14} className="text-blue-500" /> DỮ LIỆU THÔNG MINH
                         </h3>
                    </div>

                    <div className="space-y-4">
                        <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-3">
                             <Info size={16} className="text-blue-500 mt-1 shrink-0" />
                             <p className="text-[11px] text-blue-700 leading-relaxed font-medium">Nhấn vào thẻ để chèn biến thể vào văn bản. Dữ liệu thật sẽ được điền khi xuất PDF.</p>
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                             {[
                                { label: 'Họ tên Ứng viên', code: '{{name}}' },
                                { label: 'Vị trí Ứng tuyển', code: '{{position}}' },
                                { label: 'Mức lương Đề xuất', code: '{{salary}}' },
                                { label: 'Ngày Bắt đầu', code: '{{join_date}}' },
                                { label: 'Tên Công ty', code: '{{company_name}}' },
                                { label: 'Tên Recruiter', code: '{{recruiter_name}}' }
                             ].map(item => (
                                <button 
                                    key={item.label}
                                    onClick={() => editor.chain().focus().insertContent(item.code).run()}
                                    className="p-3 bg-white border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-md transition-all text-left group"
                                >
                                    <div className="text-[10px] font-bold text-slate-600 group-hover:text-blue-600">{item.label}</div>
                                    <div className="text-[9px] font-black text-slate-300 group-hover:text-blue-400 uppercase tracking-widest mt-0.5">{item.code}</div>
                                </button>
                             ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* STATUS BAR */}
            <div className="bg-white border-t border-slate-200 px-4 py-1 flex items-center justify-between text-[11px] text-slate-500 font-medium z-40">
                 <div className="flex items-center gap-6">
                    <span className="flex items-center gap-1.5"><FileText size={12} /> {editor.storage.characterCount.characters()} Ký tự</span>
                    <span className="flex items-center gap-1.5 lowercase"><Languages size={12} /> Tiếng Việt</span>
                 </div>
                 <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><Eye size={12} /> Chế độ xem Standard</span>
                    <div className="w-px h-4 bg-slate-200"></div>
                    <span className="text-blue-600 font-bold">TalentOS Editor Core v3.0</span>
                 </div>
            </div>
        </div>
    );
}
