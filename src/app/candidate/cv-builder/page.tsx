'use client';

import { useState, useEffect, useRef } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import { 
    Save, Download, ArrowLeft, Palette, Layout, Type, 
    Plus, Image as ImageIcon, Sparkles, FileText, 
    User, Mail, Phone, MapPin, Globe, Briefcase, GraduationCap, Code,
    CheckCircle2, XCircle, Activity
} from 'lucide-react';
import Link from 'next/link';

// Types
interface CVSection {
    id: string;
    type: string;
    title: string;
    content: any;
    isEnabled: boolean;
}

interface CVSettings {
    fontFamily: string;
    fontSize: string;
    primaryColor: string;
    lineSpacing: number;
    layout: string[];
}

export default function CVBuilderPage() {
    const [activeTab, setActiveTab] = useState<'design' | 'sections' | 'layout' | 'templates'>('design');
    const [selectedTemplate, setSelectedTemplate] = useState<'modern' | 'professional-blue' | 'modern-sidebar'>('modern');
    const [isSaving, setIsSaving] = useState(false);
    const [cvTitle, setCvTitle] = useState('CV chưa đặt tên');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // CV Content State
    const [cvContent, setCvContent] = useState<any>({
        personalInfo: {
            fullName: 'Khánh Đỗ Trung',
            jobTitle: 'Vị trí ứng tuyển',
            email: 'hr.khanhdo@gmail.com',
            phone: '0123 456 789',
            address: 'Hà Nội, Việt Nam',
            website: 'facebook.com/TopCV.vn',
            gender: 'Nam',
            dob: 'DD/MM/YYYY',
            avatar: ''
        },
        summary: 'Mục tiêu nghề nghiệp của bạn, bao gồm mục tiêu ngắn hạn và dài hạn',
        experience: [
            { id: '1', company: 'Tên công ty', role: 'Vị trí công việc', start: 'Bắt đầu', end: 'Kết thúc', description: 'Mô tả quá trình làm việc của bạn' }
        ],
        education: [
            { id: '1', school: 'Tên trường học', major: 'Ngành học / Môn học', start: 'Bắt đầu', end: 'Kết thúc', description: 'Mô tả quá trình học tập hoặc thành tích của bạn' }
        ],
        skills: [
            { id: '1', name: 'Tên kỹ năng', level: 'Mô tả kỹ năng' }
        ]
    });

    // Settings State
    const [settings, setSettings] = useState<CVSettings>({
        fontFamily: 'Inter',
        fontSize: 'medium',
        primaryColor: '#3b82f6',
        lineSpacing: 1.5,
        layout: ['personalInfo', 'summary', 'education', 'experience', 'skills']
    });

    const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [showAiModal, setShowAiModal] = useState(false);
    const [currentAiSection, setCurrentAiSection] = useState('');

    const updateField = (path: string, value: any) => {
        const newData = { ...cvContent };
        const keys = path.split('.');
        let current = newData;
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
        setCvContent(newData);
    };

    const addSection = (id: string, label: string) => {
        if (settings.layout.includes(id)) return;
        
        setSettings({
            ...settings,
            layout: [...settings.layout, id]
        });
        
        // Add default content for the new section if not exists
        if (!cvContent[id]) {
            const defaultContents: any = {
                projects: [{ id: Date.now().toString(), name: 'Tên dự án', role: 'Vai trò', description: 'Mô tả dự án của bạn' }],
                awards: [{ id: Date.now().toString(), name: 'Tên giải thưởng', date: 'Thời gian', organization: 'Tổ chức' }],
                certificates: [{ id: Date.now().toString(), name: 'Tên chứng chỉ', date: 'Thời gian' }],
                activities: [{ id: Date.now().toString(), name: 'Tên hoạt động', role: 'Vai trò', start: 'Bắt đầu', end: 'Kết thúc', description: 'Mô tả hoạt động' }],
                skills: [{ id: Date.now().toString(), name: 'Kỹ năng mới', level: 'Mô tả' }]
            };
            setCvContent({
                ...cvContent,
                [id]: defaultContents[id] || []
            });
        }
    };

    const addItem = (sectionId: string) => {
        const defaultItems: any = {
            experience: { id: Date.now().toString(), company: 'Tên công ty', role: 'Vị trí', start: 'Bắt đầu', end: 'Kết thúc', description: 'Mô tả công việc' },
            education: { id: Date.now().toString(), school: 'Tên trường', major: 'Ngành học', start: 'Bắt đầu', end: 'Kết thúc', description: 'Mô tả học tập' },
            skills: { id: Date.now().toString(), name: 'Kỹ năng mới', level: 'Độ thành thạo' },
            projects: { id: Date.now().toString(), name: 'Dự án mới', role: 'Vai trò', link: '', description: 'Mô tả dự án' },
            awards: { id: Date.now().toString(), name: 'Giải thưởng mới', date: 'Thời gian', organization: 'Tổ chức' },
            certificates: { id: Date.now().toString(), name: 'Chứng chỉ mới', date: 'Thời gian' },
            activities: { id: Date.now().toString(), name: 'Hoạt động mới', role: 'Vai trò', start: 'Bắt đầu', end: 'Kết thúc', description: 'Mô tả' }
        };

        if (defaultItems[sectionId]) {
            setCvContent({
                ...cvContent,
                [sectionId]: [...(cvContent[sectionId] || []), defaultItems[sectionId]]
            });
        }
    };

    const removeItem = (sectionId: string, index: number) => {
        const list = [...(cvContent[sectionId] || [])];
        list.splice(index, 1);
        setCvContent({
            ...cvContent,
            [sectionId]: list
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/cv-builder/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: cvTitle,
                    content: cvContent,
                    settings: settings
                })
            });
            const data = await res.json();
            if (data.success) {
                console.log("CV saved successfully");
            }
        } catch (err) {
            console.error("Failed to save CV:", err);
        } finally {
            setIsSaving(false);
        }
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updateField('personalInfo.avatar', reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const fetchAiSuggestions = async (section: string) => {
        setCurrentAiSection(section);
        setIsAiLoading(true);
        setShowAiModal(true);
        try {
            const res = await fetch('/api/ai-cv-suggest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    section,
                    jobTitle: cvContent.personalInfo.jobTitle,
                    currentContent: section === 'summary' ? cvContent.summary : ''
                })
            });
            const data = await res.json();
            setAiSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
        } catch (err) {
            console.error("AI Error:", err);
        } finally {
            setIsAiLoading(false);
        }
    };

    const ProfessionalBlueTemplate = () => (
        <div className="w-full bg-white text-left animate-in fade-in duration-500" style={{ fontFamily: settings.fontFamily, lineHeight: settings.lineSpacing }}>
            <div className="p-8 sm:p-12">
                {/* Header Section */}
                <header className="flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-10 group relative p-4 hover:bg-slate-50/50 rounded-2xl transition">
                    <div className="w-32 h-40 overflow-hidden rounded-sm border border-gray-200 shrink-0 relative group/avatar cursor-pointer">
                        <img
                            src={cvContent.personalInfo.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1974&auto=format&fit=crop"}
                            alt={cvContent.personalInfo.fullName}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover/avatar:opacity-100 transition flex items-center justify-center text-[10px] font-bold text-blue-700 uppercase tracking-widest">Thay ảnh</div>
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                        <h1 
                            className="text-4xl font-bold text-[#1e3a8a] tracking-tight mb-4 uppercase outline-none focus:bg-blue-50 p-1 rounded transition"
                            contentEditable 
                            onBlur={(e) => updateField('personalInfo.fullName', e.currentTarget.textContent)}
                            suppressContentEditableWarning
                        >
                            {cvContent.personalInfo.fullName}
                        </h1>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 text-sm text-gray-700 italic">
                            <div className="flex items-center justify-center sm:justify-start gap-2 group/field">
                                <MapPin className="w-4 h-4 text-[#1e3a8a]" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.address', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">
                                    {cvContent.personalInfo.address}
                                </span>
                            </div>
                            <div className="flex items-center justify-center sm:justify-start gap-2 group/field">
                                <Phone className="w-4 h-4 text-[#1e3a8a]" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.phone', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">
                                    {cvContent.personalInfo.phone}
                                </span>
                            </div>
                            <div className="flex items-center justify-center sm:justify-start gap-2 group/field">
                                <Mail className="w-4 h-4 text-[#1e3a8a]" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.email', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">
                                    {cvContent.personalInfo.email}
                                </span>
                            </div>
                            <div className="flex items-center justify-center sm:justify-start gap-2 group/field">
                                <Globe className="w-4 h-4 text-[#1e3a8a]" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.website', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">
                                    {cvContent.personalInfo.website}
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Render sections based on layout */}
                <div className="space-y-8">
                    {settings.layout.map(sectionId => {
                        if (sectionId === 'personalInfo') return null;
                        
                        const sectionLabels: any = {
                            summary: 'Summary',
                            experience: 'Work Experience',
                            education: 'Education',
                            skills: 'Additional Information',
                            projects: 'Projects',
                            awards: 'Awards',
                            certificates: 'Certificates',
                            activities: 'Activities'
                        };

                        return (
                            <section key={sectionId} className="group relative">
                                <h2 className="text-lg font-bold text-[#1e3a8a] uppercase border-b-2 border-[#1e3a8a] pb-1 mb-4 flex items-center justify-between group/header italic">
                                    {sectionLabels[sectionId]}
                                    {sectionId !== 'summary' && (
                                        <button 
                                            onClick={() => addItem(sectionId)}
                                            className="opacity-0 group-hover/header:opacity-100 transition-all flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#1e3a8a] hover:text-blue-800 italic"
                                        >
                                            <Plus className="w-3 h-3" /> Thêm mới
                                        </button>
                                    )}
                                </h2>

                                {/* AI Suggestions Trigger */}
                                {(sectionId === 'summary' || sectionId === 'experience') && (
                                    <div className="absolute -right-6 top-8 opacity-0 group-hover:opacity-100 transition z-10 scale-0 group-hover:scale-100 duration-300">
                                        <button 
                                            onClick={() => fetchAiSuggestions(sectionId)}
                                            className="w-10 h-10 bg-gradient-to-br from-[#1e3a8a] to-blue-800 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition active:scale-95"
                                        >
                                            <Sparkles className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}

                                {sectionId === 'summary' ? (
                                    <p 
                                        className="text-gray-700 leading-relaxed text-sm outline-none focus:bg-blue-50 p-2 rounded-xl transition italic"
                                        contentEditable 
                                        onBlur={(e) => updateField('summary', e.currentTarget.textContent)}
                                        suppressContentEditableWarning
                                    >
                                        {cvContent.summary}
                                    </p>
                                ) : (
                                    <div className="space-y-6">
                                        {cvContent[sectionId]?.map((item: any, idx: number) => (
                                            <div key={item.id} className="relative group/item hover:bg-slate-50/50 rounded-lg p-2 transition">
                                                <button 
                                                    onClick={() => removeItem(sectionId, idx)}
                                                    className="absolute -right-2 top-2 opacity-0 group-hover/item:opacity-100 p-1 bg-red-50 text-red-500 rounded hover:bg-red-100 transition"
                                                >
                                                    <Plus className="w-3 h-3 rotate-45" />
                                                </button>

                                                {sectionId === 'experience' && (
                                                    <div>
                                                        <div className="flex justify-between items-baseline mb-2">
                                                            <h3 className="font-bold text-gray-900 outline-none focus:bg-blue-50 px-1 rounded transition italic" contentEditable onBlur={(e) => updateField(`experience.${idx}.role`, e.currentTarget.textContent)} suppressContentEditableWarning>
                                                                {item.role}, <span className="text-[#1e3a8a]">{item.company}</span>
                                                            </h3>
                                                            <span className="text-[10px] font-black text-gray-400 bg-slate-50 px-2 py-1 rounded-full italic transition uppercase tracking-widest" contentEditable onBlur={(e) => updateField(`experience.${idx}.start`, e.currentTarget.textContent)} suppressContentEditableWarning>
                                                                {item.start} - {item.end}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-gray-700 leading-relaxed italic outline-none focus:bg-blue-50 p-1 rounded transition" contentEditable onBlur={(e) => updateField(`experience.${idx}.description`, e.currentTarget.textContent)} suppressContentEditableWarning>
                                                            {item.description}
                                                        </p>
                                                    </div>
                                                )}
                                                
                                                {sectionId === 'education' && (
                                                    <div>
                                                        <div className="flex justify-between items-baseline mb-1">
                                                            <h3 className="font-bold text-gray-900 outline-none focus:bg-blue-50 px-1 rounded transition italic" contentEditable onBlur={(e) => updateField(`education.${idx}.major`, e.currentTarget.textContent)} suppressContentEditableWarning>
                                                                {item.major}
                                                            </h3>
                                                            <span className="text-[10px] font-black text-gray-400 bg-slate-50 px-2 py-1 rounded-full italic transition uppercase tracking-widest" contentEditable onBlur={(e) => updateField(`education.${idx}.start`, e.currentTarget.textContent)} suppressContentEditableWarning>
                                                                {item.start} - {item.end}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-gray-700 italic outline-none focus:bg-blue-50 px-1 rounded transition font-medium" contentEditable onBlur={(e) => updateField(`education.${idx}.school`, e.currentTarget.textContent)} suppressContentEditableWarning>
                                                            {item.school}
                                                        </p>
                                                    </div>
                                                )}

                                                {sectionId === 'skills' && (
                                                    <div className="flex gap-2 text-sm text-gray-700 italic">
                                                        <span className="font-bold shrink-0 text-[#1e3a8a]" contentEditable onBlur={(e) => updateField(`skills.${idx}.name`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.name}:</span>
                                                        <span contentEditable onBlur={(e) => updateField(`skills.${idx}.level`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.level}</span>
                                                    </div>
                                                )}

                                                {['projects', 'awards', 'certificates', 'activities'].includes(sectionId) && (
                                                     <div className="flex justify-between">
                                                        <div className="flex-1">
                                                            <h4 className="font-bold text-gray-900 italic outline-none focus:bg-blue-50 px-1 rounded" contentEditable onBlur={(e) => updateField(`${sectionId}.${idx}.name`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.name}</h4>
                                                            <p className="text-sm text-gray-600 italic outline-none focus:bg-blue-50 px-1 rounded" contentEditable onBlur={(e) => updateField(`${sectionId}.${idx}.description`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.description || item.role || item.organization}</p>
                                                        </div>
                                                        <span className="text-[10px] font-black text-slate-400 italic shrink-0 uppercase tracking-tighter" contentEditable onBlur={(e) => updateField(`${sectionId}.${idx}.date`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.date || item.start || ''}</span>
                                                     </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        )
                    })}
                </div>
            </div>
        </div>
    );

    const ModernSidebarTemplate = () => (
        <div className="w-full flex min-h-[297mm] text-left animate-in fade-in duration-500" style={{ fontFamily: settings.fontFamily }}>
            {/* LEFT SIDEBAR */}
            <div className="w-[30%] bg-[#1e3a5f] text-white p-8 group relative shrink-0">
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-24 h-24 rounded-2xl bg-white/10 mb-6 flex items-center justify-center border-2 border-white/20 border-dashed hover:border-white/50 transition cursor-pointer overflow-hidden group/avatar relative"
                >
                    {cvContent.personalInfo.avatar ? (
                        <img src={cvContent.personalInfo.avatar} className="w-full h-full object-cover" alt="Avatar" />
                    ) : (
                        <ImageIcon className="w-8 h-8 opacity-20" />
                    )}
                    <div className="absolute inset-0 bg-blue-600/40 opacity-0 group-hover/avatar:opacity-100 transition flex items-center justify-center text-[8px] font-bold uppercase tracking-widest">Thay ảnh</div>
                </div>
                <h1 
                    className="text-2xl font-bold mb-1 uppercase outline-none focus:bg-white/20 p-1 rounded transition"
                    contentEditable 
                    onBlur={(e) => updateField('personalInfo.fullName', e.currentTarget.textContent)}
                    suppressContentEditableWarning
                >
                    {cvContent.personalInfo.fullName}
                </h1>
                <p 
                    className="text-sm text-blue-200 mb-8 italic outline-none focus:bg-white/20 p-1 rounded transition"
                    contentEditable 
                    onBlur={(e) => updateField('personalInfo.jobTitle', e.currentTarget.textContent)}
                    suppressContentEditableWarning
                >
                    {cvContent.personalInfo.jobTitle}
                </p>

                <div className="space-y-6">
                    <div className="section">
                        <h3 className="text-sm font-bold border-b border-white pb-1 mb-3 uppercase tracking-wider italic">Contact</h3>
                        <div className="space-y-2 text-xs text-blue-100 italic">
                            <div className="flex items-center gap-2 group/field">
                                <Phone className="w-3 h-3 shrink-0" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.phone', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-white/20 px-1 rounded transition overflow-hidden text-ellipsis">{cvContent.personalInfo.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 group/field">
                                <Mail className="w-3 h-3 shrink-0" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.email', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-white/20 px-1 rounded transition overflow-hidden text-ellipsis whitespace-nowrap">{cvContent.personalInfo.email}</span>
                            </div>
                            <div className="flex items-center gap-2 group/field">
                                <Globe className="w-3 h-3 shrink-0" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.website', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-white/20 px-1 rounded transition overflow-hidden text-ellipsis">{cvContent.personalInfo.website}</span>
                            </div>
                            <div className="flex items-center gap-2 group/field">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span contentEditable onBlur={(e) => updateField('personalInfo.address', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-white/20 px-1 rounded transition overflow-hidden text-ellipsis">{cvContent.personalInfo.address}</span>
                            </div>
                        </div>
                    </div>

                    <div className="section">
                        <h3 className="text-sm font-bold border-b border-white pb-1 mb-3 uppercase tracking-wider italic">Skills</h3>
                        <ul className="list-disc ml-4 space-y-1 text-xs text-blue-100 italic">
                            {cvContent.skills?.map((skill: any, idx: number) => (
                                <li key={idx} className="group/item relative pr-4">
                                    <span contentEditable onBlur={(e) => updateField(`skills.${idx}.name`, e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-white/20 rounded px-1 transition">{skill.name}</span>
                                    <button onClick={() => removeItem('skills', idx)} className="absolute -right-2 top-0.5 opacity-0 group-hover/item:opacity-100 p-0.5 text-red-300 hover:text-red-500 transition"><Plus className="w-2.5 h-2.5 rotate-45" /></button>
                                </li>
                            ))}
                        </ul>
                        <button onClick={() => addItem('skills')} className="mt-2 text-[10px] font-bold text-blue-300 hover:text-white uppercase tracking-widest flex items-center gap-1 transition-all italic"><Plus className="w-2 h-2" /> Thêm kỹ năng</button>
                    </div>

                    <div className="section">
                        <h3 className="text-sm font-bold border-b border-white pb-1 mb-3 uppercase tracking-wider italic">Language</h3>
                        <div className="text-xs text-blue-100 italic space-y-1">
                            <p className="hover:bg-white/20 px-1 rounded transition" contentEditable suppressContentEditableWarning>English - Fluent</p>
                            <p className="hover:bg-white/20 px-1 rounded transition" contentEditable suppressContentEditableWarning>Spanish - Native</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="w-[70%] bg-white p-10 space-y-8">
                <section className="group relative">
                    <h2 className="text-lg font-bold text-[#1e3a5f] border-b-2 border-[#1e3a5f] pb-1 mb-3 uppercase tracking-wider flex items-center justify-between group/header italic">
                        About Me
                        <button onClick={() => fetchAiSuggestions('summary')} className="opacity-0 group-hover:opacity-100 p-1 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition"><Sparkles className="w-3.5 h-3.5" /></button>
                    </h2>
                    <p 
                        className="text-xs text-slate-700 leading-relaxed italic outline-none focus:bg-blue-50 p-2 rounded-xl transition"
                        contentEditable 
                        onBlur={(e) => updateField('summary', e.currentTarget.textContent)}
                        suppressContentEditableWarning
                    >
                        {cvContent.summary}
                    </p>
                </section>

                <section className="group relative">
                    <h2 className="text-lg font-bold text-[#1e3a5f] border-b-2 border-[#1e3a5f] pb-1 mb-4 uppercase tracking-wider flex items-center justify-between group/header italic">
                        Experience
                        <button onClick={() => addItem('experience')} className="opacity-0 group-hover/header:opacity-100 text-[10px] text-blue-600 flex items-center gap-1 transition italic uppercase tracking-widest"><Plus className="w-3 h-3" /> Add Job</button>
                    </h2>
                    <div className="space-y-6">
                        {cvContent.experience?.map((job: any, idx: number) => (
                            <div key={job.id} className="relative group/item hover:bg-slate-50 rounded-lg p-2 transition">
                                <button onClick={() => removeItem('experience', idx)} className="absolute -right-2 top-2 opacity-0 group-hover/item:opacity-100 p-1 text-red-500 hover:bg-red-50 rounded transition"><Plus className="w-3 h-3 rotate-45" /></button>
                                <h4 className="font-bold text-slate-900 italic outline-none focus:bg-blue-50 px-1 rounded transition" contentEditable onBlur={(e) => updateField(`experience.${idx}.role`, e.currentTarget.textContent)} suppressContentEditableWarning>{job.role}</h4>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-semibold text-[#1e3a5f] italic outline-none focus:bg-blue-50 px-1 rounded transition" contentEditable onBlur={(e) => updateField(`experience.${idx}.company`, e.currentTarget.textContent)} suppressContentEditableWarning>{job.company}</span>
                                    <span className="text-[10px] text-slate-500 italic font-bold" contentEditable onBlur={(e) => updateField(`experience.${idx}.start`, e.currentTarget.textContent)} suppressContentEditableWarning>{job.start} – {job.end}</span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed italic outline-none focus:bg-blue-50 p-1 rounded transition" contentEditable onBlur={(e) => updateField(`experience.${idx}.description`, e.currentTarget.textContent)} suppressContentEditableWarning>{job.description}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="group relative">
                    <h2 className="text-lg font-bold text-[#1e3a5f] border-b-2 border-[#1e3a5f] pb-1 mb-3 uppercase tracking-wider flex items-center justify-between group/header italic">
                        Education
                        <button onClick={() => addItem('education')} className="opacity-0 group-hover/header:opacity-100 text-[10px] text-blue-600 flex items-center gap-1 transition italic uppercase tracking-widest"><Plus className="w-3 h-3" /> Add Edu</button>
                    </h2>
                    <div className="space-y-4">
                        {cvContent.education?.map((edu: any, idx: number) => (
                            <div key={edu.id} className="relative group/item hover:bg-slate-50 rounded-lg p-2 transition">
                                <button onClick={() => removeItem('education', idx)} className="absolute -right-2 top-2 opacity-0 group-hover/item:opacity-100 p-1 text-red-500 hover:bg-red-50 rounded transition"><Plus className="w-3 h-3 rotate-45" /></button>
                                <h4 className="font-bold text-slate-900 italic outline-none focus:bg-blue-50 px-1 rounded transition" contentEditable onBlur={(e) => updateField(`education.${idx}.major`, e.currentTarget.textContent)} suppressContentEditableWarning>{edu.major}</h4>
                                <div className="flex justify-between items-center italic">
                                    <span className="text-xs text-[#1e3a5f] font-medium" contentEditable onBlur={(e) => updateField(`education.${idx}.school`, e.currentTarget.textContent)} suppressContentEditableWarning>{edu.school}</span>
                                    <span className="text-[10px] text-slate-500 font-bold" contentEditable onBlur={(e) => updateField(`education.${idx}.start`, e.currentTarget.textContent)} suppressContentEditableWarning>{edu.start} – {edu.end}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col relative">
            {/* AI MODAL */}
            {showAiModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                            <div className="flex items-center gap-3">
                                <Sparkles className="w-6 h-6 text-yellow-300" />
                                <h3 className="font-bold text-lg italic">Gợi ý AI cho {currentAiSection === 'summary' ? 'Mục tiêu' : 'Kinh nghiệm'}</h3>
                            </div>
                            <button onClick={() => setShowAiModal(false)} className="p-1 hover:bg-white/20 rounded-lg transition">
                                <Plus className="w-5 h-5 rotate-45" />
                            </button>
                        </div>
                        <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar italic">
                            {isAiLoading ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-4">
                                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent animate-spin rounded-full"></div>
                                    <p className="text-slate-500 font-medium">AI đang soạn thảo...</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {aiSuggestions.map((suggestion, idx) => (
                                        <div 
                                            key={idx} 
                                            className="p-4 rounded-xl border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer group"
                                            onClick={() => {
                                                if (currentAiSection === 'summary') updateField('summary', suggestion);
                                                setShowAiModal(false);
                                            }}
                                        >
                                            <p className="text-sm text-slate-700 leading-relaxed">{suggestion}</p>
                                            <div className="mt-3 flex justify-end">
                                                <span className="text-[10px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition tracking-wider uppercase italic">Sử dụng gợi ý này →</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {/* TOP BAR */}
            <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <Link href="/candidate" className="p-2 hover:bg-slate-50 rounded-lg transition text-slate-500">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div className="h-6 w-[1px] bg-slate-200" />
                    <input 
                        value={cvTitle}
                        onChange={(e) => setCvTitle(e.target.value)}
                        className="font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none px-1 py-0.5 transition"
                    />
                </div>
                
                <div className="flex items-center gap-3">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handlePhotoUpload} 
                    />
                    <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-2"
                        onClick={handleSave}
                        disabled={isSaving}
                    >
                        <Save className="w-4 h-4" /> {isSaving ? 'Đang lưu...' : 'Lưu bản nháp'}
                    </Button>
                    <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700">
                        <Download className="w-4 h-4" /> Tải PDF
                    </Button>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* LEFT SIDEBAR (TABS) */}
                <aside className="w-16 bg-white border-r border-slate-200 flex flex-col items-center py-4 gap-4 shrink-0">
                    {[
                        { id: 'design', icon: <Palette className="w-5 h-5" />, label: 'Thiết kế' },
                        { id: 'sections', icon: <Plus className="w-5 h-5" />, label: 'Thêm mục' },
                        { id: 'layout', icon: <Layout className="w-5 h-5" />, label: 'Bố cục' },
                        { id: 'templates', icon: <FileText className="w-5 h-5" />, label: 'Mẫu CV' },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`p-3 rounded-xl transition flex flex-col items-center gap-1 ${
                                activeTab === tab.id 
                                ? 'bg-blue-50 text-blue-600 shadow-sm' 
                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                            }`}
                            title={tab.label}
                        >
                            {tab.icon}
                            <span className="text-[10px] font-medium leading-none">{tab.label}</span>
                        </button>
                    ))}
                </aside>

                {/* TAB PANEL (EDITOR CONTROLS) */}
                <aside className="w-80 bg-white border-r border-slate-200 flex flex-col overflow-y-auto custom-scrollbar shrink-0">
                    <div className="p-5 border-b border-slate-100">
                        <h2 className="font-bold text-slate-900 capitalize italic">{activeTab === 'design' ? 'Thiết kế & Phông chữ' : activeTab === 'sections' ? 'Thêm mục mới' : activeTab === 'layout' ? 'Chỉnh sửa bố cục' : 'Thư viện mẫu CV'}</h2>
                    </div>
                    
                    <div className="p-5 space-y-6">
                        {activeTab === 'design' && (
                            <div className="space-y-6">
                                <section>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block text-left">Phông chữ</label>
                                    <select 
                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
                                        value={settings.fontFamily}
                                        onChange={(e) => setSettings({...settings, fontFamily: e.target.value})}
                                    >
                                        <option value="Inter">Inter (Mặc định)</option>
                                        <option value="Roboto">Roboto</option>
                                        <option value="Outfit">Outfit</option>
                                    </select>
                                </section>

                                <section>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block text-left">Màu chủ đề</label>
                                    <div className="flex flex-wrap gap-2">
                                        {['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#6366f1', '#1e293b'].map(color => (
                                            <button
                                                key={color}
                                                onClick={() => setSettings({...settings, primaryColor: color})}
                                                className={`w-8 h-8 rounded-full border-2 transition ${
                                                    settings.primaryColor === color ? 'border-slate-400 scale-110' : 'border-transparent'
                                                }`}
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </section>

                                <section>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block text-left">Khoảng cách dòng</label>
                                    <input 
                                        type="range" min="1" max="2" step="0.1" 
                                        value={settings.lineSpacing}
                                        onChange={(e) => setSettings({...settings, lineSpacing: parseFloat(e.target.value)})}
                                        className="w-full accent-blue-600"
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 italic">
                                        <span>Gọn</span>
                                        <span>Rộng</span>
                                    </div>
                                </section>
                            </div>
                        )}

                        {activeTab === 'sections' && (
                            <div className="space-y-3">
                                {[
                                    { id: 'projects', icon: <Briefcase className="w-4 h-4" />, label: 'Dự án chuyên sâu' },
                                    { id: 'awards', icon: <Sparkles className="w-4 h-4" />, label: 'Giải thưởng & Thành tích' },
                                    { id: 'certificates', icon: <FileText className="w-4 h-4" />, label: 'Chứng chỉ chuyên môn' },
                                    { id: 'activities', icon: <User className="w-4 h-4" />, label: 'Hoạt động ngoại khóa' },
                                ].map(section => {
                                    const isAdded = settings.layout.includes(section.id);
                                    return (
                                        <button 
                                            key={section.id} 
                                            onClick={() => addSection(section.id, section.label)}
                                            disabled={isAdded}
                                            className={`w-full flex items-center gap-3 p-4 rounded-xl border transition group text-left ${
                                                isAdded ? 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed' : 'border-slate-100 hover:border-blue-200 hover:bg-blue-50'
                                            }`}
                                        >
                                            <div className="w-8 h-8 bg-slate-50 group-hover:bg-white rounded-lg flex items-center justify-center shrink-0">
                                                {section.icon}
                                            </div>
                                            <span className="text-sm font-bold text-slate-700 italic">{section.label}</span>
                                            {isAdded ? <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" /> : <Plus className="w-4 h-4 text-slate-300 ml-auto" />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {activeTab === 'layout' && (
                            <div className="space-y-2">
                                <p className="text-[10px] font-bold text-slate-400 mb-4 italic uppercase tracking-widest">Sắp xếp các mục trên CV</p>
                                {settings.layout.map((item, index) => (
                                    <div key={item} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm transition hover:border-blue-300 group">
                                        <div className="w-6 h-6 flex items-center justify-center text-slate-300">
                                            <Layout className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-700 italic">
                                            {item === 'personalInfo' ? 'Thông tin cá nhân' : 
                                             item === 'summary' ? 'Mục tiêu' : 
                                             item === 'education' ? 'Học vấn' : 
                                             item === 'experience' ? 'Kinh nghiệm' : 
                                             item === 'projects' ? 'Dự án' :
                                             item === 'awards' ? 'Giải thưởng' :
                                             item === 'certificates' ? 'Chứng chỉ' :
                                             item === 'activities' ? 'Hoạt động' : 'Kỹ năng'}
                                        </span>
                                        {item !== 'personalInfo' && (
                                            <button 
                                                onClick={() => setSettings({...settings, layout: settings.layout.filter(l => l !== item)})}
                                                className="ml-auto opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-red-500 transition"
                                            >
                                                <XCircle className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'templates' && (
                            <div className="space-y-4">
                                {[
                                    { id: 'modern', name: 'Hiện đại (Mặc định)', thumb: 'Modern' },
                                    { id: 'professional-blue', name: 'Professional Blue', thumb: 'ProfessionalBlue' },
                                    { id: 'modern-sidebar', name: 'Olivia Modern', thumb: 'Olivia' }
                                ].map(template => (
                                    <div 
                                        key={template.id} 
                                        onClick={() => setSelectedTemplate(template.id as any)}
                                        className={`rounded-xl border-2 overflow-hidden transition cursor-pointer bg-white group ${
                                            selectedTemplate === template.id ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-200 hover:border-blue-300'
                                        }`}
                                    >
                                        <div className={`aspect-[3/4] flex items-center justify-center text-[10px] italic group-hover:scale-105 transition duration-500 text-center px-4 ${
                                             template.id === 'modern' ? 'bg-slate-50 text-slate-400' : 
                                             template.id === 'professional-blue' ? 'bg-[#1e3a8a] text-white' : 'bg-[#1e3a5f] text-white flex-col gap-1'
                                        }`}>
                                            {template.id === 'modern-sidebar' && <div className="w-full flex h-full"><div className="w-1/3 bg-[#1e3a5f]"></div><div className="w-2/3 bg-white"></div></div>}
                                            {template.id !== 'modern-sidebar' && `Bản xem trước mẫu ${template.name}`}
                                        </div>
                                        <div className="p-3 flex items-center justify-between">
                                            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest italic">{template.name}</span>
                                            {selectedTemplate === template.id && <CheckCircle2 className="w-4 h-4 text-blue-500" />}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>

                {/* MAIN CONTENT (LIVE PREVIEW & EDITOR) */}
                <main className="flex-1 overflow-y-auto bg-slate-50 p-8 custom-scrollbar relative flex flex-col items-center">
                    <div className="max-w-[210mm] w-full bg-white shadow-2xl min-h-[297mm] relative" style={{ fontFamily: settings.fontFamily, lineHeight: settings.lineSpacing }}>
                        {selectedTemplate === 'modern' ? (
                            <div className="p-[15mm] text-left">
                                {/* CV HEADER */}
                                <div className="flex gap-10 mb-10 group relative p-4 hover:bg-slate-50/50 rounded-2xl transition">
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-32 h-32 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300 italic shrink-0 overflow-hidden border-2 border-slate-200 border-dashed hover:border-blue-300 transition cursor-pointer group/avatar relative"
                                    >
                                        {cvContent.personalInfo.avatar ? (
                                            <img src={cvContent.personalInfo.avatar} className="w-full h-full object-cover" alt="Avatar" />
                                        ) : (
                                            <ImageIcon className="w-8 h-8 opacity-20 group-hover/avatar:opacity-40 transition" />
                                        )}
                                        <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover/avatar:opacity-100 transition flex items-center justify-center text-[10px] font-bold text-blue-700 uppercase tracking-widest">Thay ảnh</div>
                                    </div>
                                    <div className="flex-1">
                                        <h1 
                                            className="text-4xl font-extrabold text-slate-900 mb-2 outline-none focus:bg-blue-50 p-1 rounded transition whitespace-nowrap overflow-hidden" 
                                            contentEditable 
                                            onBlur={(e) => updateField('personalInfo.fullName', e.currentTarget.textContent)}
                                            suppressContentEditableWarning
                                        >
                                            {cvContent.personalInfo.fullName}
                                        </h1>
                                        <p 
                                            className="text-xl font-bold opacity-70 mb-5 italic outline-none focus:bg-blue-50 p-1 rounded transition" 
                                            style={{ color: settings.primaryColor }} 
                                            contentEditable 
                                            onBlur={(e) => updateField('personalInfo.jobTitle', e.currentTarget.textContent)}
                                            suppressContentEditableWarning
                                        >
                                            {cvContent.personalInfo.jobTitle}
                                        </p>
                                        <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-slate-500 italic">
                                            <div className="flex items-center gap-2 group/field">
                                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                                <span contentEditable onBlur={(e) => updateField('personalInfo.email', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">{cvContent.personalInfo.email}</span>
                                            </div>
                                            <div className="flex items-center gap-2 group/field">
                                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                                <span contentEditable onBlur={(e) => updateField('personalInfo.phone', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">{cvContent.personalInfo.phone}</span>
                                            </div>
                                            <div className="flex items-center gap-2 group/field">
                                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                                <span contentEditable onBlur={(e) => updateField('personalInfo.address', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">{cvContent.personalInfo.address}</span>
                                            </div>
                                            <div className="flex items-center gap-2 group/field">
                                                <Globe className="w-3.5 h-3.5 text-slate-400" />
                                                <span contentEditable onBlur={(e) => updateField('personalInfo.website', e.currentTarget.textContent)} suppressContentEditableWarning className="hover:bg-slate-100 px-1 rounded transition">{cvContent.personalInfo.website}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* CV BODY SECTIONS */}
                                <div className="space-y-12">
                                    {settings.layout.map(sectionId => {
                                        if (sectionId === 'personalInfo') return null;

                                        const sectionLabels: any = {
                                            summary: 'Mục tiêu nghề nghiệp',
                                            experience: 'Kinh nghiệm làm việc',
                                            education: 'Học vấn',
                                            skills: 'Kỹ năng chuyên môn',
                                            projects: 'Dự án nổi bật',
                                            awards: 'Giải thưởng & Danh hiệu',
                                            certificates: 'Chứng chỉ',
                                            activities: 'Hoạt động & Cộng đồng'
                                        };

                                        return (
                                            <section key={sectionId} className="group relative">
                                                {/* Section Header */}
                                                <div className="flex items-end justify-between border-b-2 mb-6 pb-1 transition-all group/header" style={{ borderColor: settings.primaryColor }}>
                                                    <h2 className="text-base font-black uppercase tracking-[0.2em] italic" style={{ color: settings.primaryColor }}>
                                                        {sectionLabels[sectionId]}
                                                    </h2>
                                                    
                                                    {/* Add Button for Lists */}
                                                    {sectionId !== 'summary' && (
                                                        <button 
                                                            onClick={() => addItem(sectionId)}
                                                            className="opacity-0 group-hover/header:opacity-100 transition-all flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 italic"
                                                        >
                                                            <Plus className="w-3 h-3" /> Thêm mới
                                                        </button>
                                                    )}
                                                </div>

                                                {/* AI Suggestions Trigger (Floating) */}
                                                {(sectionId === 'summary' || sectionId === 'experience') && (
                                                    <div className="absolute -right-6 top-8 opacity-0 group-hover:opacity-100 transition z-10 scale-0 group-hover:scale-100 duration-300">
                                                        <button 
                                                            onClick={() => fetchAiSuggestions(sectionId)}
                                                            className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition active:scale-95"
                                                            title="Gợi ý AI"
                                                        >
                                                            <Sparkles className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                )}

                                                {/* Section Content */}
                                                {sectionId === 'summary' ? (
                                                    <p 
                                                        className="text-sm text-slate-700 leading-relaxed outline-none focus:bg-blue-50 p-2 rounded-xl italic transition" 
                                                        contentEditable 
                                                        onBlur={(e) => updateField('summary', e.currentTarget.textContent)}
                                                        suppressContentEditableWarning
                                                    >
                                                        {cvContent.summary}
                                                    </p>
                                                ) : (
                                                    <div className="space-y-8">
                                                        {cvContent[sectionId]?.map((item: any, idx: number) => (
                                                            <div key={item.id} className="relative group/item p-4 hover:bg-slate-50/50 rounded-2xl transition">
                                                                {/* Delete Button */}
                                                                <button 
                                                                    onClick={() => removeItem(sectionId, idx)}
                                                                    className="absolute -right-4 top-4 opacity-0 group-hover/item:opacity-100 p-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition duration-300"
                                                                >
                                                                    <Plus className="w-4 h-4 rotate-45" />
                                                                </button>

                                                                {sectionId === 'experience' && (
                                                                    <>
                                                                        <div className="flex justify-between items-start mb-2">
                                                                            <div className="flex-1">
                                                                                <h3 className="font-bold text-slate-900 text-base italic outline-none focus:bg-blue-50 px-1 rounded inline-block" contentEditable onBlur={(e) => updateField(`experience.${idx}.company`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.company}</h3>
                                                                                <p className="text-sm font-bold text-slate-500 italic outline-none focus:bg-blue-50 px-1 rounded" contentEditable onBlur={(e) => updateField(`experience.${idx}.role`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.role}</p>
                                                                            </div>
                                                                            <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-3 py-1 rounded-full italic shrink-0" contentEditable onBlur={(e) => updateField(`experience.${idx}.start`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.start} - {item.end}</span>
                                                                        </div>
                                                                        <p className="text-sm text-slate-600 leading-relaxed italic outline-none focus:bg-blue-50 p-1 rounded" contentEditable onBlur={(e) => updateField(`experience.${idx}.description`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.description}</p>
                                                                    </>
                                                                )}

                                                                {sectionId === 'education' && (
                                                                    <>
                                                                        <div className="flex justify-between items-start mb-2">
                                                                            <div className="flex-1">
                                                                                <h3 className="font-bold text-slate-900 text-base italic outline-none focus:bg-blue-50 px-1 rounded inline-block" contentEditable onBlur={(e) => updateField(`education.${idx}.school`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.school}</h3>
                                                                                <p className="text-sm font-bold text-slate-500 italic outline-none focus:bg-blue-50 px-1 rounded" contentEditable onBlur={(e) => updateField(`education.${idx}.major`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.major}</p>
                                                                            </div>
                                                                            <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-3 py-1 rounded-full italic shrink-0" contentEditable onBlur={(e) => updateField(`education.${idx}.start`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.start} - {item.end}</span>
                                                                        </div>
                                                                        <p className="text-sm text-slate-600 italic outline-none focus:bg-blue-50 p-1 rounded font-medium" contentEditable onBlur={(e) => updateField(`education.${idx}.description`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.description}</p>
                                                                    </>
                                                                )}

                                                                {sectionId === 'skills' && (
                                                                    <div className="grid grid-cols-2 gap-4">
                                                                        <div className="flex flex-col">
                                                                            <span className="text-sm font-bold text-slate-800 italic outline-none focus:bg-blue-50 px-1 rounded mb-1" contentEditable onBlur={(e) => updateField(`skills.${idx}.name`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.name}</span>
                                                                            <span className="text-xs text-slate-500 italic outline-none focus:bg-blue-50 px-1 rounded" contentEditable onBlur={(e) => updateField(`skills.${idx}.level`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.level}</span>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {sectionId === 'projects' && (
                                                                    <div className="flex flex-col">
                                                                        <div className="flex justify-between items-start mb-1">
                                                                            <h3 className="font-bold text-slate-900 text-base italic outline-none focus:bg-blue-50 px-1 rounded" contentEditable onBlur={(e) => updateField(`projects.${idx}.name`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.name}</h3>
                                                                            <span className="text-xs font-bold text-slate-400 italic outline-none focus:bg-blue-50 px-1 rounded" contentEditable onBlur={(e) => updateField(`projects.${idx}.role`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.role}</span>
                                                                        </div>
                                                                        <p className="text-sm text-slate-500 leading-relaxed italic outline-none focus:bg-blue-50 p-1 rounded" contentEditable onBlur={(e) => updateField(`projects.${idx}.description`, e.currentTarget.textContent)} suppressContentEditableWarning>{item.description}</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </section>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : selectedTemplate === 'professional-blue' ? (
                            <ProfessionalBlueTemplate />
                        ) : (
                            <ModernSidebarTemplate />
                        )}
                    </div>
                </main>

                {/* RIGHT SIDEBAR (AI OPTIMIZATION) */}
                <aside className="w-80 bg-white border-l border-slate-200 flex flex-col overflow-y-auto custom-scrollbar shrink-0">
                    <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <h3 className="font-bold text-[11px] text-slate-400 uppercase tracking-widest italic flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-600" /> Chỉ số tối ưu hóa
                        </h3>
                        <span className="text-blue-600 font-black text-sm">85%</span>
                    </div>

                    <div className="p-6 space-y-8">
                        {/* Score Circle */}
                        <div className="flex justify-center py-4">
                            <div className="relative w-32 h-32 flex items-center justify-center">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="64" cy="64" r="58" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                                    <circle cx="64" cy="64" r="58" fill="none" stroke="#2563eb" strokeWidth="8" strokeDasharray="364.4" strokeDashoffset="54.6" strokeLinecap="round" />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-3xl font-black text-slate-900">85</span>
                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">ATS Score</span>
                                </div>
                            </div>
                        </div>

                        {/* AI Gợi ý */}
                        <div className="space-y-4 text-left">
                            <h4 className="flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wider italic">
                                <Sparkles className="w-4 h-4 text-yellow-500 fill-yellow-500" /> Gợi ý từ AI
                            </h4>
                            <div className="p-4 rounded-2xl bg-orange-50 border border-orange-100 space-y-2">
                                <p className="text-[11px] font-bold text-orange-700 uppercase italic">Cải thiện nội dung</p>
                                <p className="text-xs text-orange-800 leading-relaxed font-medium italic">Sử dụng nhiều động từ mạnh hơn trong phần kinh nghiệm để làm nổi bật kỹ năng quản lý nhóm của bạn.</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 space-y-2">
                                <p className="text-[11px] font-bold text-blue-700 uppercase italic">Từ khóa thiếu hụt</p>
                                <p className="text-xs text-blue-800 leading-relaxed font-medium italic">Hãy thêm các từ khóa: **Design System**, **Accessibility** để khớp hơn với JD.</p>
                            </div>
                        </div>

                        {/* Checklist */}
                        <div className="space-y-4 text-left">
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider italic">Danh sách kiểm tra</h4>
                            <div className="space-y-3">
                                {[
                                    { text: 'Thông tin liên hệ đầy đủ', done: true },
                                    { text: 'Mục tiêu rõ ràng', done: true },
                                    { text: 'Sử dụng động từ hành động', done: false },
                                    { text: 'Định dạng chuẩn ATS', done: true },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        {item.done ? <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" /> : <div className="w-4 h-4 border-2 border-slate-200 rounded-full shrink-0" />}
                                        <span className={`text-[11px] font-medium italic ${item.done ? 'text-slate-600' : 'text-slate-400'}`}>{item.text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-auto p-6 border-t border-slate-100">
                        <Button className="w-full gap-2 bg-slate-900 hover:bg-slate-800 text-[10px] font-black uppercase tracking-widest h-12 rounded-xl">
                            So sánh với JD
                        </Button>
                    </div>
                </aside>
            </div>
        </div>
    );
}
