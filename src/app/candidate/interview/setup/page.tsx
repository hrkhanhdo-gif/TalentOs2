'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/utils/supabase';

export default function InterviewSetup() {
  const router = useRouter();
  const [position, setPosition] = useState('');
  const [language, setLanguage] = useState('vi');
  const [duration, setDuration] = useState(15);
  const [cvFile, setCvFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvFile) return alert('Vui lòng tải lên CV');
    // upload CV to Supabase storage
    const { data, error } = await supabase.storage
      .from('cv')
      .upload(`public/${cvFile.name}`, cvFile);
    if (error) return alert('Upload CV thất bại');
    const cvUrl = supabase.storage.from('cv').getPublicUrl(data.path).publicURL;
    // create interview session record
    const { error: insertError } = await supabase.from('interview_sessions').insert({
      user_id: supabase.auth.user()?.id,
      position,
      language,
      duration,
      cv_url: cvUrl,
      status: 'draft',
    });
    if (insertError) return alert('Tạo session thất bại');
    router.push('/candidate/interview/check');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-headline mb-4">Thiết lập AI Interview</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-body mb-1">Vị trí</label>
          <input
            type="text"
            value={position}
            onChange={e => setPosition(e.target.value)}
            required
            className="w-full border rounded p-2"
          />
        </div>
        <div>
          <label className="block font-body mb-1">Ngôn ngữ</label>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="w-full border rounded p-2"
          >
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </div>
        <div>
          <label className="block font-body mb-1">Thời lượng (phút)</label>
          <select
            value={duration}
            onChange={e => setDuration(parseInt(e.target.value))}
            className="w-full border rounded p-2"
          >
            <option value={15}>15</option>
            <option value={30}>30</option>
            <option value={45}>45</option>
          </select>
        </div>
        <div>
          <label className="block font-body mb-1">Tải lên CV</label>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={e => setCvFile(e.target.files?.[0] ?? null)}
            required
            className="w-full"
          />
        </div>
        <button
          type="submit"
          className="bg-primary-fixed text-white font-headline py-2 px-4 rounded"
        >
          Bắt đầu phỏng vấn
        </button>
      </form>
    </div>
  );
}
