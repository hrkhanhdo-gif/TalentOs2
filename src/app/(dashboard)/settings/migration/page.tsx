'use client';

import { useState } from 'react';
import { Database, FileJson, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { migrateCandidates } from '@/app/actions/migration';

export default function MigrationPage() {
    const [jsonInput, setJsonInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string; count?: number } | null>(null);

    const handleMigrate = async () => {
        if (!jsonInput.trim()) return;

        setIsLoading(true);
        setResult(null);

        try {
            const data = JSON.parse(jsonInput);
            if (!Array.isArray(data)) {
                throw new Error('Dữ liệu phải là một mảng JSON (ví dụ: [{}, {}])');
            }

            const response = await migrateCandidates(data);
            setResult(response);
        } catch (error: any) {
            setResult({
                success: false,
                message: error.message || 'Lỗi định dạng JSON. Anh kiểm tra lại nhé!'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                    <Database className="text-white w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Di chuyển dữ liệu (Migration)</h1>
                    <p className="text-slate-500 text-sm">Đưa dữ liệu từ Google Sheets cũ sang hệ thống Next.js V8 mới.</p>
                </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex gap-3 text-amber-800">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm">
                    <p className="font-bold mb-1">Hướng dẫn nhanh cho Admin:</p>
                    <ul className="list-disc list-inside space-y-1 opacity-90">
                        <li>Mở Google Sheets cũ của anh lên.</li>
                        <li>Copy vùng dữ liệu ứng viên (không lấy tiêu đề).</li>
                        <li>Dùng công cụ chuyển sang JSON rùi dán vào ô bên dưới ạ.</li>
                        <li>Anh nhớ điền **SUPABASE URL** và **KEY** vào `.env.local` trước nhé!</li>
                    </ul>
                </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 space-y-4">
                <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                        <FileJson className="w-4 h-4 text-emerald-500" /> Dán dữ liệu JSON tại đây
                    </label>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Format: Array of Objects</span>
                </div>

                <textarea
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    placeholder='[{"name": "Nguyễn Văn A", "email": "a@gmail.com", "position": "React Dev"}, ...]'
                    className="w-full h-80 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-mono focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                ></textarea>

                <button
                    onClick={handleMigrate}
                    disabled={isLoading || !jsonInput.trim()}
                    className="w-full bg-slate-900 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-slate-200 disabled:opacity-30 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        <>Bắt đầu di chuyển <ArrowRight className="w-5 h-5" /></>
                    )}
                </button>
            </div>

            {result && (
                <div className={`p-5 rounded-2xl border flex gap-3 animate-in zoom-in-95 duration-300 ${result.success ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}>
                    {result.success ? <CheckCircle2 className="w-6 h-6 shrink-0" /> : <AlertCircle className="w-6 h-6 shrink-0" />}
                    <div>
                        <p className="font-bold">{result.success ? 'Thành công rùi ạ!' : 'Ối, có lỗi rùi.'}</p>
                        <p className="text-sm opacity-90">{result.message}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
