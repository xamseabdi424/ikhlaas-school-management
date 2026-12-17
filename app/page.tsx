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

const translations: Record&lt;string, Record&lt;'en' | 'so', string&gt;&gt; = {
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
 guardianName: { en: 'Guardian Name', so: 'Magaca Daa 'ime' },
 guardianPhone: { en: 'Guardian Phone', so: 'Taleefanka Daa 'ime' },
 totalStudents: { en: 'Total Students', so: 'Wadarta Ardayda' },
 totalTeachers: { en: 'Total Teachers', so: 'Wadarta Macallimiinta' },
 totalClasses: { en: 'Total Classes', so: 'Wadarta Fasallada' },
 moduleSetupPending: { en: 'Module setup pending', so: 'Qaybta weli dejin ma dhamin' },
  setupMessage: { en: 'Setup required: Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables in your .env.local file.', so: 'Dejinta waa loo baahan yahay: Fadlan deji NEXT_PUBLIC_SUPABASE_URL iyo NEXT_PUBLIC_SUPABASE_ANON_KEY ee .env.local' },
};

export default function Home() {
  const [lang, setLang] = useState&lt;'en' | 'so'&gt;('en');
  const [page, setPage] = useState&lt;Page&gt;('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState&lt;{ email?: string } | null&gt;(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [students, setStudents] = useState&lt;Student[]&gt;([]);
  const [teachers, setTeachers] = useState&lt;Teacher[]&gt;([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    gender: '',
    class_name: '',
    guardian_name: '',
    guardian_phone: '',
  });

  const t = (key: keyof typeof translations) =&gt; translations[key]?.[lang] || String(key);

  useEffect(() =&gt; {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }) =&gt; {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) =&gt; {
      setUser(session?.user ?? null);
    });
    return () =&gt; subscription.unsubscribe();
  }, []);

  useEffect(() =&gt; {
    if (!supabase || !user) return;
    fetchStudents();
    fetchTeachers();
  }, [user]);

  const fetchStudents = async () =&gt; {
    if (!supabase) return;
    const { data } = await supabase.from('students').select('*');
    if (data) setStudents(data as Student[]);
  };

  const fetchTeachers = async () =&gt; {
    if (!supabase) return;
    const { data } = await supabase.from('teachers').select('*');
    if (data) setTeachers(data as Teacher[]);
  };

  const handleSignIn = async (e: React.FormEvent) =&gt; {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setLoading(false);
  };

  const handleSignOut = async () =&gt; {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  const handleAddStudent = async (e: React.FormEvent) =&gt; {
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
      &lt;div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f0fdf4', padding: '20px' }}&gt;
        &lt;div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '40px', maxWidth: '520px', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}&gt;
          &lt;h1 style={{ color: '#16a34a', fontSize: '24px', marginBottom: '16px' }}&gt;IKHLAAS School Management&lt;/h1&gt;
          &lt;p style={{ color: '#374151', fontSize: '16px', lineHeight: '1.6' }}&gt;
            {translations.setupMessage[lang]}
          &lt;/p&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    );
  }

  if (!user) {
    return (
      &lt;div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f0fdf4', padding: '20px' }}&gt;
        &lt;div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '40px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}&gt;
          &lt;div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}&gt;
            &lt;h1 style={{ color: '#16a34a', fontSize: '20px', margin: 0 }}&gt;IKHLAAS School&lt;/h1&gt;
            &lt;button
              onClick={() =&gt; setLang(lang === 'en' ? 'so' : 'en')}
              style={{ padding: '4px 10px', backgroundColor: '#dcfce7', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#16a34a', fontWeight: 'bold', fontSize: '12px' }}
            &gt;
              {lang === 'en' ? 'Soomaali' : 'English'}
            &lt;/button&gt;
          &lt;/div&gt;
          {error &amp;&amp; &lt;p style={{ color: '#dc2626', marginBottom: '12px', fontSize: '14px' }}&gt;{error}&lt;/p&gt;}
          &lt;form onSubmit={handleSignIn}&gt;
            &lt;div style={{ marginBottom: '16px' }}&gt;
              &lt;label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontWeight: '500', fontSize: '14px' }}&gt;{t('email')}&lt;/label&gt;
              &lt;input
                type=&quot;email&quot;
                value={email}
                onChange={(e) =&gt; setEmail(e.target.value)}
                required
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              /&gt;
            &lt;/div&gt;
            &lt;div style={{ marginBottom: '20px' }}&gt;
              &lt;label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontWeight: '500', fontSize: '14px' }}&gt;{t('password')}&lt;/label&gt;
              &lt;input
                type=&quot;password&quot;
                value={password}
                onChange={(e) =&gt; setPassword(e.target.value)}
                required
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              /&gt;
            &lt;/div&gt;
            &lt;button
              type=&quot;submit&quot;
              disabled={loading}
              style={{ width: '100%', padding: '12px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
            &gt;
              {loading ? '...' : t('signIn')}
            &lt;/button&gt;
          &lt;/form&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    );
  }

  const renderContent = () =&gt; {
    if (pendingPages.includes(page)) {
      return (
        &lt;div style={{ padding: '40px', textAlign: 'center' }}&gt;
          &lt;p style={{ color: '#6b7280', fontSize: '18px' }}&gt;Module setup pending&lt;/p&gt;
        &lt;/div&gt;
      );
    }

    switch (page) {
      case 'dashboard':
        return (
          &lt;div&gt;
            &lt;h2 style={{ color: '#16a34a', marginBottom: '24px', fontSize: '22px' }}&gt;{t('dashboard')}&lt;/h2&gt;
            &lt;div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}&gt;
              &lt;div style={{ backgroundColor: '#dcfce7', borderRadius: '12px', padding: '24px', textAlign: 'center' }}&gt;
                &lt;p style={{ fontSize: '36px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}&gt;{students.length}&lt;/p&gt;
                &lt;p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}&gt;{t('totalStudents')}&lt;/p&gt;
              &lt;/div&gt;
              &lt;div style={{ backgroundColor: '#dcfce7', borderRadius: '12px', padding: '24px', textAlign: 'center' }}&gt;
                &lt;p style={{ fontSize: '36px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}&gt;{teachers.length}&lt;/p&gt;
                &lt;p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}&gt;{t('totalTeachers')}&lt;/p&gt;
              &lt;/div&gt;
              &lt;div style={{ backgroundColor: '#dcfce7', borderRadius: '12px', padding: '24px', textAlign: 'center' }}&gt;
                &lt;p style={{ fontSize: '36px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}&gt;{CLASS_OPTIONS.length}&lt;/p&gt;
                &lt;p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}&gt;{t('totalClasses')}&lt;/p&gt;
              &lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        );

      case 'students':
        return (
          &lt;div&gt;
            &lt;div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}&gt;
              &lt;h2 style={{ color: '#16a34a', fontSize: '22px', margin: 0 }}&gt;{t('students')}&lt;/h2&gt;
              &lt;button
                onClick={() =&gt; setShowAddForm(!showAddForm)}
                style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}
              &gt;
                {t('addStudent')}
              &lt;/button&gt;
            &lt;/div&gt;
            {showAddForm &amp;&amp; (
              &lt;form onSubmit={handleAddStudent} style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}&gt;
                &lt;div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}&gt;
                  &lt;div&gt;
                    &lt;label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}&gt;{t('fullName')}&lt;/label&gt;
                    &lt;input
                      type=&quot;text&quot;
                      value={formData.full_name}
                      onChange={(e) =&gt; setFormData({ ...formData, full_name: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    /&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}&gt;{t('gender')}&lt;/label&gt;
                    &lt;select
                      value={formData.gender}
                      onChange={(e) =&gt; setFormData({ ...formData, gender: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    &gt;
                      &lt;option value=&quot;&quot;&gt;--&lt;/option&gt;
                      &lt;option value=&quot;Male&quot;&gt;Male&lt;/option&gt;
                      &lt;option value=&quot;Female&quot;&gt;Female&lt;/option&gt;
                    &lt;/select&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}&gt;{t('className')}&lt;/label&gt;
                    &lt;select
                      value={formData.class_name}
                      onChange={(e) =&gt; setFormData({ ...formData, class_name: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    &gt;
                      &lt;option value=&quot;&quot;&gt;--&lt;/option&gt;
                      {CLASS_OPTIONS.map((c) =&gt; (
                        &lt;option key={c} value={c}&gt;{c}&lt;/option&gt;
                      ))}
                    &lt;/select&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}&gt;{t('guardianName')}&lt;/label&gt;
                    &lt;input
                      type=&quot;text&quot;
                      value={formData.guardian_name}
                      onChange={(e) =&gt; setFormData({ ...formData, guardian_name: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    /&gt;
                  &lt;/div&gt;
                  &lt;div&gt;
                    &lt;label style={{ display: 'block', marginBottom: '4px', color: '#374151', fontSize: '14px' }}&gt;{t('guardianPhone')}&lt;/label&gt;
                    &lt;input
                      type=&quot;tel&quot;
                      value={formData.guardian_phone}
                      onChange={(e) =&gt; setFormData({ ...formData, guardian_phone: e.target.value })}
                      required
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' }}
                    /&gt;
                  &lt;/div&gt;
                &lt;/div&gt;
                &lt;button
                  type=&quot;submit&quot;
                  style={{ padding: '10px 24px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                &gt;
                  Save
                &lt;/button&gt;
              &lt;/form&gt;
            )}
            &lt;div style={{ overflowX: 'auto' }}&gt;
              &lt;table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}&gt;
                &lt;thead&gt;
                  &lt;tr style={{ backgroundColor: '#16a34a', color: 'white' }}&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;#&lt;/th&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;{t('fullName')}&lt;/th&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;{t('gender')}&lt;/th&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;{t('className')}&lt;/th&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;Admission No&lt;/th&gt;
                  &lt;/tr&gt;
                &lt;/thead&gt;
                &lt;tbody&gt;
                  {students.length === 0 ? (
                    &lt;tr&gt;
                      &lt;td colSpan={5} style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}&gt;
                        No students found.
                      &lt;/td&gt;
                    &lt;/tr&gt;
                  ) : (
                    students.map((s, i) =&gt; (
                      &lt;tr key={s.id} style={{ borderBottom: '1px solid #e5e7eb' }}&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{i + 1}&lt;/td&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{s.full_name}&lt;/td&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{s.gender}&lt;/td&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{s.class_name}&lt;/td&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{s.admission_no}&lt;/td&gt;
                      &lt;/tr&gt;
                    ))
                  )}
                &lt;/tbody&gt;
              &lt;/table&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        );

      case 'teachers':
        return (
          &lt;div&gt;
            &lt;h2 style={{ color: '#16a34a', marginBottom: '20px', fontSize: '22px' }}&gt;{t('teachers')}&lt;/h2&gt;
            &lt;div style={{ overflowX: 'auto' }}&gt;
              &lt;table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}&gt;
                &lt;thead&gt;
                  &lt;tr style={{ backgroundColor: '#16a34a', color: 'white' }}&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;#&lt;/th&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;{t('fullName')}&lt;/th&gt;
                    &lt;th style={{ padding: '12px', textAlign: 'left', fontSize: '14px' }}&gt;Subject&lt;/th&gt;
                  &lt;/tr&gt;
                &lt;/thead&gt;
                &lt;tbody&gt;
                  {teachers.length === 0 ? (
                    &lt;tr&gt;
                      &lt;td colSpan={3} style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}&gt;
                        No teachers found.
                      &lt;/td&gt;
                    &lt;/tr&gt;
                  ) : (
                    teachers.map((t2, i) =&gt; (
                      &lt;tr key={t2.id} style={{ borderBottom: '1px solid #e5e7eb' }}&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{i + 1}&lt;/td&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{t2.full_name}&lt;/td&gt;
                        &lt;td style={{ padding: '12px', fontSize: '14px' }}&gt;{t2.subject}&lt;/td&gt;
                      &lt;/tr&gt;
                    ))
                  )}
                &lt;/tbody&gt;
              &lt;/table&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        );

      case 'classes':
        return (
          &lt;div&gt;
            &lt;h2 style={{ color: '#16a34a', marginBottom: '20px', fontSize: '22px' }}&gt;{t('classes')}&lt;/h2&gt;
            &lt;div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}&gt;
              {CLASS_OPTIONS.map((c) =&gt; {
                const count = students.filter((s) =&gt; s.class_name === c).length;
                return (
                  &lt;div key={c} style={{ backgroundColor: '#dcfce7', borderRadius: '10px', padding: '20px', textAlign: 'center' }}&gt;
                    &lt;p style={{ fontSize: '18px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}&gt;{c}&lt;/p&gt;
                    &lt;p style={{ color: '#374151', marginTop: '8px', fontSize: '14px' }}&gt;{count} {t('students')}&lt;/p&gt;
                  &lt;/div&gt;
                );
              })}
            &lt;/div&gt;
          &lt;/div&gt;
        );

      default:
        return (
          &lt;div style={{ padding: '40px', textAlign: 'center' }}&gt;
            &lt;p style={{ color: '#6b7280', fontSize: '18px' }}&gt;Module setup pending&lt;/p&gt;
          &lt;/div&gt;
        );
    }
  };

  return (
    &lt;div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f0fdf4', fontFamily: 'system-ui, sans-serif' }}&gt;
      &lt;div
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
      &gt;
        &lt;div style={{ padding: '20px', borderBottom: '1px solid #15803d' }}&gt;
          &lt;h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}&gt;IKHLAAS School&lt;/h1&gt;
        &lt;/div&gt;
        &lt;nav style={{ padding: '12px 0' }}&gt;
          {navItems.map((item) =&gt; (
            &lt;button
              key={item.key}
              onClick={() =&gt; { setPage(item.key); setSidebarOpen(false); }}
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
            &gt;
              {item.label}
            &lt;/button&gt;
          ))}
        &lt;/nav&gt;
      &lt;/div&gt;

      &lt;div style={{ flex: 1, marginLeft: sidebarOpen ? '240px' : '0', transition: 'margin-left 0.3s' }}&gt;
        &lt;header style={{ backgroundColor: 'white', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}&gt;
          &lt;button
            onClick={() =&gt; setSidebarOpen(!sidebarOpen)}
            style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#16a34a' }}
          &gt;
            ☰
          &lt;/button&gt;
          &lt;div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}&gt;
            &lt;button
              onClick={() =&gt; setLang(lang === 'en' ? 'so' : 'en')}
              style={{ padding: '4px 10px', backgroundColor: '#dcfce7', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#16a34a', fontWeight: 'bold', fontSize: '12px' }}
            &gt;
              {lang === 'en' ? 'Soomaali' : 'English'}
            &lt;/button&gt;
            &lt;span style={{ fontSize: '14px', color: '#374151' }}&gt;{user.email}&lt;/span&gt;
            &lt;button
              onClick={handleSignOut}
              style={{ padding: '6px 14px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
            &gt;
              {t('signOut')}
            &lt;/button&gt;
          &lt;/div&gt;
        &lt;/header&gt;
        &lt;main style={{ padding: '24px' }}&gt;
          {renderContent()}
        &lt;/main&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  );
    }
