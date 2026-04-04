'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import { Target, CheckCircle2, RefreshCcw, ArrowRight, Activity, BrainCircuit, Users, Award, Lock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import Link from 'next/link';

// Demo 10/28 câu cho MVP
const DISC_QUESTIONS = [
    {
        id: 1,
        options: [
            { text: 'Mạnh mẽ, quyết đoán', type: 'D' },
            { text: 'Vui vẻ, hòa đồng', type: 'I' },
            { text: 'Bình tĩnh, kiên nhẫn', type: 'S' },
            { text: 'Cẩn thận, tỉ mỉ', type: 'C' },
        ],
    },
    {
        id: 2,
        options: [
            { text: 'Thích cạnh tranh, chiến thắng', type: 'D' },
            { text: 'Thích thuyết phục, truyền cảm hứng', type: 'I' },
            { text: 'Thích làm việc nhóm, ổn định', type: 'S' },
            { text: 'Thích chuẩn xác, có hệ thống', type: 'C' },
        ],
    },
    {
        id: 3,
        options: [
            { text: 'Hành động nhanh, hướng kết quả', type: 'D' },
            { text: 'Lạc quan, nhiệt tình', type: 'I' },
            { text: 'Lắng nghe tốt, đáng tin cậy', type: 'S' },
            { text: 'Phân tích kỹ lưỡng, logic', type: 'C' },
        ],
    },
    {
        id: 4,
        options: [
            { text: 'Tự tin, dám mạo hiểm', type: 'D' },
            { text: 'Giao tiếp tốt, thích đám đông', type: 'I' },
            { text: 'Chân thành, thân thiện', type: 'S' },
            { text: 'Cầu toàn, tiêu chuẩn cao', type: 'C' },
        ],
    },
    {
        id: 5,
        options: [
            { text: 'Thích chỉ đạo, kiểm soát', type: 'D' },
            { text: 'Thích được chú ý, công nhận', type: 'I' },
            { text: 'Thích môi trường yên bình', type: 'S' },
            { text: 'Thích công việc chuyên môn sâu', type: 'C' },
        ],
    }
];

const DISC_PROFILES = {
    D: {
        title: 'Dominance (Người Thủ lĩnh)',
        color: '#ef4444',
        bg: 'bg-red-50 text-red-600 border-red-200',
        traits: ['Quyết đoán', 'Hướng kết quả', 'Cạnh tranh', 'Thích mạo hiểm', 'Tự tin'],
        careers: ['Giám đốc điều hành', 'Trưởng phòng Sales', 'Startup Founder', 'Quản lý dự án'],
        desc: 'Bạn là người mạnh mẽ, quyết đoán và luôn hướng tới kết quả. Bạn thích vượt qua thử thách và không ngại đưa ra quyết định khó khăn. Tuy nhiên, đôi khi bạn cần kiên nhẫn lắng nghe người khác nhiều hơn.'
    },
    I: {
        title: 'Influence (Người Hiện diện)',
        color: '#f59e0b',
        bg: 'bg-amber-50 text-amber-600 border-amber-200',
        traits: ['Hòa đồng', 'Nhiệt tình', 'Lạc quan', 'Thuyết phục', 'Sáng tạo'],
        careers: ['Chuyên viên PR', 'Marketing', 'Training', 'Tổ chức sự kiện', 'Sales'],
        desc: 'Bạn là người truyền cảm hứng, hòa đồng và dễ dàng xây dựng mối quan hệ. Bạn thích làm việc trong môi trường năng động, nhiều giao tiếp. Đôi khi bạn cần chú ý hơn đến tiểu tiết và việc bám sát kế hoạch.'
    },
    S: {
        title: 'Steadiness (Người Kiên định)',
        color: '#10b981',
        bg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
        traits: ['Kiên nhẫn', 'Lắng nghe', 'Ổn định', 'Đáng tin cậy', 'Tận tâm'],
        careers: ['Nhân sự (HR)', 'Chăm sóc khách hàng', 'Giáo viên', 'Y tá', 'Hỗ trợ kỹ thuật'],
        desc: 'Bạn là người chân thành, kiên nhẫn và rất đáng tin cậy trong làm việc nhóm. Bạn mang lại sự ổn định và hòa bình cho tập thể. Việc đối mặt với sự thay đổi đột ngột có thể khiến bạn hơi bối rối.'
    },
    C: {
        title: 'Compliance (Người Tuân thủ)',
        color: '#3b82f6',
        bg: 'bg-blue-50 text-blue-600 border-blue-200',
        traits: ['Phân tích', 'Chính xác', 'Logic', 'Cẩn thận', 'Hệ thống'],
        careers: ['Kế toán', 'Data Analyst', 'Lập trình viên', 'Nghiên cứu khoa học', 'Kiểm toán'],
        desc: 'Bạn là người làm việc có logic, cẩn thận và luôn hướng đến sự chuẩn xác. Bạn có khả năng phân tích vấn đề sâu sắc. Đôi khi sự cầu toàn có thể khiến bạn mất nhiều thời gian trong việc đưa ra quyết định.'
    }
};

export default function DiscAssessmentPage() {
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [step, setStep] = useState(0); // 0: intro, 1: test, 2: result
    const [result, setResult] = useState<any>(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const supabase = createClientComponentClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setIsLoggedIn(!!session);
        };
        checkUser();
        
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsLoggedIn(!!session);
        });

        return () => subscription.unsubscribe();
    }, [supabase]);

    const handleSelect = (questionId: number, type: string) => {
        const newAnswers = { ...answers, [questionId]: type };
        setAnswers(newAnswers);
        
        // Auto next if all answered (for demo, just checking length)
        if (Object.keys(newAnswers).length === DISC_QUESTIONS.length) {
            calculateResult(newAnswers);
        }
    };

    const calculateResult = (finalAnswers: Record<number, string>) => {
        const counts: Record<string, number> = { D: 0, I: 0, S: 0, C: 0 };
        Object.values(finalAnswers).forEach(type => { counts[type]++; });

        // Tìm type cao điểm nhất
        let maxType = 'D';
        let maxCount = counts.D;
        ['I', 'S', 'C'].forEach(t => {
            if (counts[t] > maxCount) {
                maxType = t;
                maxCount = counts[t];
            }
        });

        const total = Object.values(counts).reduce((a, b) => a + b, 0);
        const chartData = [
            { name: 'Dominance', value: Math.round((counts.D / total) * 100), fill: DISC_PROFILES.D.color },
            { name: 'Influence', value: Math.round((counts.I / total) * 100), fill: DISC_PROFILES.I.color },
            { name: 'Steadiness', value: Math.round((counts.S / total) * 100), fill: DISC_PROFILES.S.color },
            { name: 'Compliance', value: Math.round((counts.C / total) * 100), fill: DISC_PROFILES.C.color },
        ];

        setResult({ primary: maxType, scores: counts, chartData });
        setStep(2);
    };

    return (
        <MainLayout>
            <div className="bg-slate-50 min-h-[calc(100vh-64px)] py-12">
                <div className="max-w-4xl mx-auto px-4">
                    
                    {step === 0 && (
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-10 text-center max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-500">
                            <div className="w-20 h-20 bg-orange-100 text-orange-600 flex items-center justify-center rounded-2xl mx-auto mb-6 rotate-12">
                                <Target className="w-10 h-10" />
                            </div>
                            <h1 className="text-3xl font-extrabold text-slate-900 mb-4">Khám phá tính cách DISC</h1>
                            <p className="text-slate-500 mb-8 leading-relaxed">
                                Trắc nghiệm DISC là công cụ đánh giá hành vi phổ biến nhất thế giới. 
                                Kết quả sẽ giúp bạn hiểu rõ điểm mạnh, điểm yếu và gợi ý các công việc phù hợp nhất với tính cách tự nhiên của bạn.
                            </p>
                            <div className="grid grid-cols-2 gap-4 mb-8 text-left bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                <div><span className="font-bold text-red-500">D</span>ominance: Thống trị</div>
                                <div><span className="font-bold text-amber-500">I</span>nfluence: Hiện diện</div>
                                <div><span className="font-bold text-emerald-500">S</span>teadiness: Kiên định</div>
                                <div><span className="font-bold text-blue-500">C</span>ompliance: Tuân thủ</div>
                            </div>
                            
                            {!isLoggedIn ? (
                                <div className="mt-8 bg-orange-50/50 rounded-2xl p-6 border border-orange-100 flex flex-col items-center">
                                    <Lock className="w-8 h-8 text-orange-400 mb-3" />
                                    <h3 className="font-bold text-slate-800 mb-2">Đăng nhập để làm Test</h3>
                                    <p className="text-sm text-slate-500 mb-6 max-w-sm text-center">Tài khoản sẽ giúp lưu trữ hồ sơ tính cách của bạn lâu dài trên hệ thống TalentOS.</p>
                                    <Link href="/login" className="bg-orange-500 hover:bg-orange-600 shadow-xl shadow-orange-500/20 text-white font-bold py-3 px-8 rounded-xl w-full sm:w-auto transition-colors">
                                        Đăng nhập miễn phí
                                    </Link>
                                </div>
                            ) : (
                                <Button size="lg" className="w-full bg-orange-500 hover:bg-orange-600 shadow-xl shadow-orange-500/20" onClick={() => setStep(1)}>
                                    Bắt đầu bài Test (5 phút) <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            )}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in duration-500">
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sticky top-20 z-10 flex items-center justify-between">
                                <div>
                                    <h2 className="font-bold text-slate-800">Chọn 1 cụm từ mô tả ĐÚNG nhất về bạn</h2>
                                    <p className="text-sm text-slate-500">Câu {Object.keys(answers).length} / {DISC_QUESTIONS.length}</p>
                                </div>
                                <div className="w-48 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-orange-500 transition-all duration-300"
                                        style={{ width: `${(Object.keys(answers).length / DISC_QUESTIONS.length) * 100}%` }}
                                    />
                                </div>
                            </div>

                            {DISC_QUESTIONS.map((q, idx) => (
                                <div key={q.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
                                    <div className="flex items-center gap-4 mb-6">
                                        <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                                            {idx + 1}
                                        </span>
                                        <h3 className="text-lg font-bold text-slate-800">Bạn là người thường xuyên...</h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {q.options.map((opt, i) => {
                                            const isSelected = answers[q.id] === opt.type;
                                            return (
                                                <button
                                                    key={i}
                                                    onClick={() => handleSelect(q.id, opt.type)}
                                                    className={`p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between group ${
                                                        isSelected 
                                                        ? 'border-orange-500 bg-orange-50 text-orange-700 font-bold shadow-md shadow-orange-100' 
                                                        : 'border-slate-200 text-slate-600 hover:border-orange-300 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <span>{opt.text}</span>
                                                    {isSelected && <CheckCircle2 className="w-5 h-5 text-orange-500" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {step === 2 && result && (
                        <div className="animate-in slide-in-from-bottom-8 duration-700">
                            <div className="text-center mb-8">
                                <span className="inline-block bg-orange-100 text-orange-600 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-4">
                                    Kết quả Đánh giá
                                </span>
                                <h2 className="text-4xl font-extrabold text-slate-900 mb-2">Hồ sơ tính cách của bạn</h2>
                                <p className="text-slate-500">Được phân tích dựa trên sự lựa chọn tự nhiên của bạn.</p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Chart Panel */}
                                <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-8 lg:col-span-1">
                                    <h3 className="font-bold text-slate-800 mb-6 text-center">Tỷ lệ các nhóm (DISC)</h3>
                                    <div className="h-64 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={result.chartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={90}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                    stroke="none"
                                                >
                                                    {result.chartData.map((entry: any, index: number) => (
                                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                                    ))}
                                                </Pie>
                                                <RechartsTooltip formatter={(value: number) => `${value}%`} />
                                                <Legend verticalAlign="bottom" height={36}/>
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="mt-6 flex justify-center gap-4 border-t border-slate-100 pt-6">
                                        <Button variant="outline" size="sm" onClick={() => { setAnswers({}); setStep(1); }} className="w-full">
                                            <RefreshCcw className="w-4 h-4 mr-2" /> Làm lại
                                        </Button>
                                    </div>
                                </div>

                                {/* Detail Panel */}
                                <div className="lg:col-span-2 space-y-6">
                                    <div className={`rounded-3xl border-2 p-8 relative overflow-hidden ${DISC_PROFILES[result.primary as keyof typeof DISC_PROFILES].bg}`}>
                                        <div className="absolute top-0 right-0 p-8 opacity-10 font-black text-9xl leading-none">
                                            {result.primary}
                                        </div>
                                        <div className="relative z-10">
                                            <p className="text-sm font-black uppercase tracking-widest mb-2 opacity-80">Nhóm tính cách nổi trội</p>
                                            <h2 className="text-3xl font-extrabold mb-4">
                                                {DISC_PROFILES[result.primary as keyof typeof DISC_PROFILES].title}
                                            </h2>
                                            <p className="font-medium leading-relaxed opacity-90 max-w-lg mb-6">
                                                {DISC_PROFILES[result.primary as keyof typeof DISC_PROFILES].desc}
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {DISC_PROFILES[result.primary as keyof typeof DISC_PROFILES].traits.map(t => (
                                                    <span key={t} className="bg-white/50 px-3 py-1.5 rounded-full text-xs font-bold border border-current/20 shadow-sm">
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                                        <p className="font-bold text-slate-800 flex items-center gap-2 mb-6">
                                            <Activity className="w-5 h-5 text-blue-500" /> 
                                            Ngành nghề gợi ý phù hợp nhất
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {DISC_PROFILES[result.primary as keyof typeof DISC_PROFILES].careers.map(c => (
                                                <div key={c} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-colors">
                                                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm text-blue-600 flex items-center justify-center shrink-0">
                                                        <Award className="w-5 h-5" />
                                                    </div>
                                                    <span className="font-semibold text-slate-700">{c}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}
