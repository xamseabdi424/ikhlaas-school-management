'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl && supabaseAnonKey
 ? createClient(supabaseUrl, supabaseAnonKey)
 : null;

type Student = {
  id: string;
  full_name: string;
  gender: string;
  class_name: string;
  guardian_name: string;
  guardian_phone: string;
  admission_no: string;
};

type Teacher = {
  id: string;
  full_name: string;
  subject: string;
};

type Page = 'dashboard' | 'students' | 'teachers' | 'classes' | 'fees' | 'attendance' | 'settings';

const CLASS_OPTIONS = ['KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'];

const translations: Record＜string, Record＜'en' | 'so', string＞＞ = {
 dashboard: { en: 'Dashboard', so: 'Shaxda Guud' },
 students: { en: 'Students', so: 'Ardayda' },
 teachers: { en: 'Teachers', so: 'Macallimiinta' },
 classes: { en: 'Classes', so: 'Fasallada' },
 fees: { en: 'Fees', so: 'Lacagaha' },
 attendance: { en: 'Attendance', so: 'Imaanshaha' },
 settings: { en: 'Settings', so: 'Dejinta' },
 signIn: { en: 'Sign In', so: 'Soo Gal' },
 signOut: { en: 'Sign Out', so: 'Ka Bax' },
 email: { en: 'Email', so: 'Iimayl' },
 password: { en: 'Password', so: 'Furaha Sirta' },
 addStudent: { en: 'Add Student', so: 'Ku Dar Arday' },
 fullName: { en: 'Full Name', so: 'Magaca oo Dhamayn' },
 gender: { en: 'Gender', so: 'Jinsiga' },
 className: { en: 'Class', so: 'Fasalka' },
 guardianName: { en: 'Guardian Name', so: "Magaca Daa'ime" },
 guardianPhone: { en: 'Guardian Phone', so: "Taleefanka Daa'ime" },
 totalStudents: { en: 'Total Students', so: 'Wadarta Ardayda' },
 totalTeachers: { en: 'Total Teachers', so: 'Wadarta Macallimiinta' },
 totalClasses: { en: 'Total Classes', so: 'Wadarta Fasallada' },
 moduleSetupPending: { en: 'Module setup pending', so: 'Qaybta weli dejin ma dhamin' },
  setupMessage: { en: 'Setup required: Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables in your .env.local file.', so: 'Dejinta waa loo baahan yahay: Fadlan deji NEXT_PUBLIC_SUPABASE_URL iyo NEXT_PUBLIC_SUPABASE_ANON_KEY ee .env.local' },
};

export default function Home() {
  const [lang, setLang] = useState＜'en' | 'so'＞('en');
  const [page, setPage] = useState＜Page＞('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState＜{ email?: string } | null＞(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [students, setStudents] = useState＜Student[]＞([]);
  const [teachers, setTeachers] = useState＜Teacher[]＞([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    gender: '',
    class_name: '',
    guardian_name: '',
    guardian_phone: '',
  });

  const t = (key: keyof typeof translations) =＞ translations[key]?.[lang] || String(key);

  useEffect(() =＞ {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }) =＞ {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) =＞ {
      setUser(session?.user ?? null);
    });
    return () =＞ subscription.unsubscribe();
  }, []);

  useEffect(() =＞ {
    if (!supabase || !user) return;
    fetchStudents();
    fetchTeachers();
  }, [user]);

  const fetchStudents = async () =＞ {
    if (!supabase) return;
    const { data } = await supabase.from('students').select('*');
    if (data) setStudents(data as Student[]);
  };

  const fetchTeachers = async () =＞ {
    if (!supabase) return;
    const { data } = await supabase.from('teachers').select('*');
    if (data) setTeachers(data as Teacher[]);
  };

  const handleSignIn = async (e: React.FormEvent) =＞ {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setLoading(false);
  };

  const handleSignOut = async () =＞ {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  const handleAddStudent = async (e: React.FormEvent) =＞ {
    e.preventDefault();
    if (!supabase) return;
    const admission_no = `ADM-${Date.now()}`;
    const { error } = await supabase.from('students').insert([{ ...formData, admission_no }]);
    if (!error) {
      setShowAddForm(false);
      setFormData({ full_name: '', gender: '', class_name: '', guardian_name: '', guardian_phone: '' });
      fetchStudents();
    }
  };

  const navItems: { key: Page; label: string }[] = [
    { key: 'dashboard', label: t('dashboard') },
    { key: 'students', label: t('students') },
    { key: 'teachers', label: t('teachers') },
    { key: 'classes', label: t('classes') },
    { key: 'fees', label: t('fees') },
    { key: 'attendance', label: t('attendance') },
    { key: 'settings', label: t('settings') },
  ];

  const pendingPages: Page[] = ['fees', 'attendance', 'settings'];

  if (!supabase) {
    return (
      ＜div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f0fdf4', padding: '20px' }}＞
        ＜div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '40px', maxWidth: '520px', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}＞
          ＜h1 style={{ color: '#16a34a', fontSize: '24px', marginBottom: '16px' }}＞IKHLAAS School Management＜/h1＞
          ＜p style={{ color: '#374151', fontSize: '16px', lineHeight: '1.6' }}＞
            {translations.setupMessage[lang]}
          ＜/p＞
        ＜/div＞
      ＜/div＞
    );
  }

  if (!user) {
    return (
      ＜div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f0fdf4', padding: '20px' }}＞
        ＜div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '40px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}＞
          ＜div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}＞
            ＜h1 style={{ color: '#16a34a', fontSize: '20px', margin: 0 }}＞IKHLAAS School＜/h1＞
            ＜button
              onClick={() =＞ setLang(lang === 'en' ? 'so' : 'en')}
              style={{ padding: '4px 10px', backgroundColor: '#dcfce7', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#16a34a', fontWeight: 'bold', fontSize: '12px' }}
            ＞
              {lang === 'en' ? 'Soomaali' : 'English'}
            ＜/button＞
          ＜/div＞
          {error && ＜p style={{ color: '#dc2626', marginBottom: '12px', fontSize: '14px' }}＞{error}＜/p＞}
          ＜form onSubmit={handleSignIn}＞
            ＜div style={{ marginBottom: '16px' }}＞
              ＜label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontWeight: '500', fontSize: '14px' }}＞{t('email')}＜/label＞
              ＜input
                type="email"
                value={email}
                onChange={(e) =＞ setEmail(e.target.value)}
                required
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              /＞
            ＜/div＞
            ＜div style={{ marginBottom: '20px' }}＞
              ＜label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontWeight: '500', fontSize: '14px' }}＞{t('password')}＜/label＞
              ＜input
                type="password"
                value={password}
                onChange={(e) =＞ setPassword(e.target.value)}
                required
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              /＞
            ＜/div＞
            ＜button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '12px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
            ＞
              {loading ? '...' : t('signIn')}
            ＜/button＞
          ＜/form＞
        ＜/div＞
      ＜/div＞
    );
  }

  const renderContent = () =＞ {
    if (pendingPages.includes(page)) {
      return (
        ＜div style={{ padding: '40px', textAlign: 'center' }}＞
          ＜p style={{ color: '#6b7280', fontSize: '18px' }}＞Module setup pending＜/p＞
        ＜/div＞
      );
    }

    switch (page) {
      case 'dashboard':
        return (
          ＜div＞
            ＜h2 style={{ color: '#16a34a', marginBottom: '24px', fontSize: '22px' }}＞{t('dashboard')}＜/h2＞
            ＜div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}＞
              ＜div style={{ backgroundColor: '#dcfce7', borderRadius: '12px', padding: '24px', textAlign: 'center' }}＞
                ＜p style={{ fontSize: '36px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}＞{students.length}＜/p＞
                ＜p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}＞{t('totalStudents')}＜/p＞
              ＜/div＞
              ＜div style={{ backgroundColor: '#dcfce7', borderRadius: '12px', padding: '24px', textAlign: 'center' }}＞
                ＜p style={{ fontSize: '36px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}＞{teachers.length}＜/p＞
                ＜p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}＞{t('totalTeachers')}＜/p＞
              ＜/div＞
              ＜div style={{ backgroundColor: '#dcfce7', borderRadius: '12px', padding: '24px', textAlign: 'center' }}＞
                ＜p style={{ fontSize: '36px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}＞{CLASS_OPTIONS.length}＜/p＞
                ＜p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}＞{t('totalClasses')}＜/p＞
              ＜/div＞
            ＜/div＞
          ＜/div＞
        );

      case 'students':
        return (
          ＜div＞
            ＜div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}＞
              ＜h2 style={{ color: '#16a34a', fontSize: '22px', margin: 0 }}＞{t('students')}＜/h2＞
              ＜button
                onClick={() =＞ setShowAddForm(!showAddForm)}
                style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}
              ＞
                {t('addStudent')}
              ＜/button＞
            ＜/div＞
            {showAddForm && (
              ＜form onSubmit={handleAddStudent} style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}＞
                ＜div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}＞
                  ＜div＞
                    ＜label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}＞{t('fullName')}＜/label＞
                    ＜input
                      type="text"
                      value={formData.full_name}
                      onChange={(e) =＞ setFormData({ ...formData, full_name: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    /＞
                  ＜/div＞
                  ＜div＞
                    ＜label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}＞{t('gender')}＜/label＞
                    ＜select
                      value={formData.gender}
                      onChange={(e) =＞ setFormData({ ...formData, gender: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    ＞
                      ＜option value=""＞--＜/option＞
                      ＜option value="Male"＞Male＜/option＞
                      ＜option value="Female"＞Female＜/option＞
                    ＜/select＞
                  ＜/div＞
                  ＜div＞
                    ＜label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}＞{t('className')}＜/label＞
                    ＜select
                      value={formData.class_name}
                      onChange={(e) =＞ setFormData({ ...formData, class_name: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    ＞
                      ＜option value=""＞--＜/option＞
                      {CLASS_OPTIONS.map((c) =＞ (
                        ＜option key={c} value={c}＞{c}＜/option＞
                      ))}
                    ＜/select＞
                  ＜/div＞
                  ＜div＞
                    ＜label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}＞{t('guardianName')}＜/label＞
                    ＜input
                      type="text"
                      value={formData.guardian_name}
                      onChange={(e) =＞ setFormData({ ...formData, guardian_name: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    /＞
                  ＜/div＞
                  ＜div＞
                    ＜label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}＞{t('guardianPhone')}＜/label＞
                    ＜input
                      type="tel"
                      value={formData.guardian_phone}
                      onChange={(e) =＞ setFormData({ ...formData, guardian_phone: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    /＞
                  ＜/div＞
                ＜/div＞
                ＜button
                  type="submit"
                  style={{ padding: '10px 24px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                ＞
                  Save
                ＜/button＞
              ＜/form＞
            )}
            ＜div style={{ overflowX: 'auto' }}＞
              ＜table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}＞
                ＜thead＞
                  ＜tr style={{ backgroundColor: '#16a34a', color: 'white' }}＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞#＜/th＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞{t('fullName')}＜/th＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞{t('gender')}＜/th＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞{t('className')}＜/th＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞Admission No＜/th＞
                  ＜/tr＞
                ＜/thead＞
                ＜tbody＞
                  {students.length === 0 ? (
                    ＜tr＞
                      ＜td colSpan={5} style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}＞
                        No students found.
                      ＜/td＞
                    ＜/tr＞
                  ) : (
                    students.map((s, i) =＞ (
                      ＜tr key={s.id} style={{ borderBottom: '1px solid #e5e7eb' }}＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{i + 1}＜/td＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{s.full_name}＜/td＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{s.gender}＜/td＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{s.class_name}＜/td＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{s.admission_no}＜/td＞
                      ＜/tr＞
                    ))
                  )}
                ＜/tbody＞
              ＜/table＞
            ＜/div＞
          ＜/div＞
        );

      case 'teachers':
        return (
          ＜div＞
            ＜h2 style={{ color: '#16a34a', marginBottom: '20px', fontSize: '22px' }}＞{t('teachers')}＜/h2＞
            ＜div style={{ overflowX: 'auto' }}＞
              ＜table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}＞
                ＜thead＞
                  ＜tr style={{ backgroundColor: '#16a34a', color: 'white' }}＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞#＜/th＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞{t('fullName')}＜/th＞
                    ＜th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}＞Subject＜/th＞
                  ＜/tr＞
                ＜/thead＞
                ＜tbody＞
                  {teachers.length === 0 ? (
                    ＜tr＞
                      ＜td colSpan={3} style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}＞
                        No teachers found.
                      ＜/td＞
                    ＜/tr＞
                  ) : (
                    teachers.map((t2, i) =＞ (
                      ＜tr key={t2.id} style={{ borderBottom: '1px solid #e5e7eb' }}＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{i + 1}＜/td＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{t2.full_name}＜/td＞
                        ＜td style={{ padding: '12px', fontSize: '14px' }}＞{t2.subject}＜/td＞
                      ＜/tr＞
                    ))
                  )}
                ＜/tbody＞
              ＜/table＞
            ＜/div＞
          ＜/div＞
        );

      case 'classes':
        return (
          ＜div＞
            ＜h2 style={{ color: '#16a34a', marginBottom: '20px', fontSize: '22px' }}＞{t('classes')}＜/h2＞
            ＜div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}＞
              {CLASS_OPTIONS.map((c) =＞ {
                const count = students.filter((s) =＞ s.class_name === c).length;
                return (
                  ＜div key={c} style={{ backgroundColor: '#dcfce7', borderRadius: '10px', padding: '20px', textAlign: 'center' }}＞
                    ＜p style={{ fontSize: '18px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}＞{c}＜/p＞
                    ＜p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}＞{count} {t('students')}＜/p＞
                  ＜/div＞
                );
              })}
            ＜/div＞
          ＜/div＞
        );

      default:
        return (
          ＜div style={{ padding: '40px', textAlign: 'center' }}＞
            ＜p style={{ color: '#6b7280', fontSize: '18px' }}＞Module setup pending＜/p＞
          ＜/div＞
        );
    }
  };

  return (
    ＜div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f0fdf4', fontFamily: 'system-ui, sans-serif' }}＞
      ＜div
        style={{
          width: sidebarOpen ? '240px' : '0',
          overflow: 'hidden',
          backgroundColor: '#166534',
          color: 'white',
          transition: 'width 0.3s',
          flexShrink: 0,
          position: 'fixed',
          height: '100vh',
          zIndex: 10,
        }}
      ＞
        ＜div style={{ padding: '20px', borderBottom: '1px solid #15803d' }}＞
          ＜h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}＞IKHLAAS School＜/h1＞
        ＜/div＞
        ＜nav style={{ padding: '12px 0' }}＞
          {navItems.map((item) =＞ (
            ＜button
              key={item.key}
              onClick={() =＞ { setPage(item.key); setSidebarOpen(false); }}
              style={{
                display: 'block',
                width: '100%',
                padding: '12px 20px',
                textAlign: 'left',
                backgroundColor: page === item.key ? '#15803d' : 'transparent',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            ＞
              {item.label}
            ＜/button＞
          ))}
        ＜/nav＞
      ＜/div＞

      ＜div style={{ flex: 1, marginLeft: sidebarOpen ? '240px' : '0', transition: 'margin-left 0.3s' }}＞
        ＜header style={{ backgroundColor: 'white', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}＞
          ＜button
            onClick={() =＞ setSidebarOpen(!sidebarOpen)}
            style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#16a34a' }}
          ＞
            ☰
          ＜/button＞
          ＜div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}＞
            ＜button
              onClick={() =＞ setLang(lang === 'en' ? 'so' : 'en')}
              style={{ padding: '4px 10px', backgroundColor: '#dcfce7', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#16a34a', fontWeight: 'bold', fontSize: '12px' }}
            ＞
              {lang === 'en' ? 'Soomaali' : 'English'}
            ＜/button＞
            ＜span style={{ fontSize: '14px', color: '#374151' }}＞{user.email}＜/span＞
            ＜button
              onClick={handleSignOut}
              style={{ padding: '6px 14px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
            ＞
              {t('signOut')}
            ＜/button＞
          ＜/div＞
        ＜/header＞
        ＜main style={{ padding: '24px' }}＞
          {renderContent()}
        ＜/main＞
      ＜/div＞
    ＜/div＞
  );
    }
