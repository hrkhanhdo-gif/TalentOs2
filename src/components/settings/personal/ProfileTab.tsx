'use client';

import React, { useState, useEffect } from 'react';
import { Camera, Mail, Phone, Building2, UserCircle, Save, Loader2, Sparkles, ShieldCheck } from 'lucide-react';
import { supabase, waitForAuth } from '@/lib/supabase';
import { profileApi } from '@/lib/database';
import toast from 'react-hot-toast';
import { useAppContext } from '@/context/AppContext';

export default function ProfileTab() {
    const { t } = useAppContext();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [profile, setProfile] = useState<any>(null);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setIsLoading(true);
            const orgId = await waitForAuth();
            if (!orgId) return;

            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const data = await profileApi.getById(user.id);
                setProfile(data);
                setAvatarUrl(data?.avatar_url || null);
            }
        } catch (error) {
            console.error("Error loading profile:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !profile) return;

        try {
            setIsSaving(true);
            const fileExt = file.name.split('.').pop();
            const filePath = `${profile.id}-${Math.random()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);

            await profileApi.update(profile.id, { avatar_url: publicUrl });
            setAvatarUrl(publicUrl);
            toast.success(t('profile_updated'));
        } catch (error) {
            console.error("Upload error:", error);
            toast.error(t('upload_error'));
        } finally {
            setIsSaving(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!profile) return;
        
        setIsSaving(true);
        try {
            await profileApi.update(profile.id, {
                full_name: profile.full_name,
                username: profile.username
            });
            toast.success(t('profile_saved'));
        } catch (error) {
            toast.error(t('profile_save_error'));
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="p-20 text-center "><Loader2 className="animate-spin mx-auto w-10 h-10 text-primary" /></div>;

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* User Hero */}
            <div className="flex items-end gap-10">
                <div className="relative group">
                    <div className="w-40 h-40 bg-slate-100  rounded-[3rem] flex items-center justify-center text-slate-300  overflow-hidden border-8 border-white  shadow-2xl transition-all">
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                            <UserCircle size={80} />
                        )}
                    </div>
                    <label className="absolute -bottom-2 -right-2 w-12 h-12 bg-primary text-white rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 cursor-pointer transition-transform border-4 border-white ">
                        <Camera size={20} />
                        <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={isSaving} />
                    </label>
                </div>
                <div className="pb-4 space-y-1">
                    <div className="flex items-center gap-2">
                        <h2 className="text-4xl font-black text-slate-900  tracking-tight leading-none uppercase italic">
                            {profile?.full_name || 'Admin User'}
                        </h2>
                        <div className="p-1 bg-primary text-white rounded-full shadow-lg">
                            <ShieldCheck size={16} />
                        </div>
                    </div>
                    <p className="text-base font-bold text-slate-400  leading-none">
                        @{profile?.username || 'admin'} • {profile?.role || 'Administrator'}
                    </p>
                </div>
            </div>

            {/* Form Details */}
            <form onSubmit={handleSave} className="grid grid-cols-2 gap-10">
                <div className="space-y-8">
                    <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-400  uppercase tracking-widest pl-2">{t('full_name')}</label>
                         <div className="relative group">
                            <input 
                                type="text"
                                value={profile?.full_name || ''}
                                onChange={e => setProfile({...profile, full_name: e.target.value})}
                                className="w-full bg-white  border border-slate-100  px-6 py-4 rounded-3xl text-sm font-bold text-slate-700  focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                            />
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors">
                                <Sparkles size={18} />
                            </div>
                         </div>
                    </div>

                    <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-400  uppercase tracking-widest pl-2">{t('username')}</label>
                         <input 
                            type="text"
                            value={profile?.username || ''}
                            onChange={e => setProfile({...profile, username: e.target.value})}
                            className="w-full bg-white  border border-slate-100  px-6 py-4 rounded-3xl text-sm font-bold text-slate-700  focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="space-y-3 opacity-60">
                         <label className="text-[10px] font-black text-slate-400  uppercase tracking-widest pl-2">{t('email_readonly')}</label>
                         <div className="w-full bg-slate-50  border border-slate-100  px-6 py-4 rounded-3xl text-sm font-bold text-slate-500  flex items-center gap-3">
                            <Mail size={16} />
                            {profile?.email}
                         </div>
                    </div>

                    <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-400  uppercase tracking-widest pl-2">{t('department')}</label>
                         <div className="w-full bg-slate-50  border border-slate-100  px-6 py-4 rounded-3xl text-sm font-bold text-slate-500 flex items-center gap-3">
                            <Building2 size={16} />
                            {profile?.department || t('not_set')}
                         </div>
                    </div>
                </div>

                <div className="col-span-2 pt-10 border-t border-slate-100 ">
                    <button 
                        type="submit"
                        disabled={isSaving}
                        className="px-12 py-5 bg-slate-900  text-white  rounded-[2rem] text-xs font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-primary   transition-all transform hover:-translate-y-1 flex items-center gap-3"
                    >
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={18} />}
                        {t('save_profile')}
                    </button>
                </div>
            </form>
        </div>
    );
}
