'use client';
import {FormEvent, useEffect, useState} from 'react';
import {LoaderCircle, Newspaper, Sparkles} from 'lucide-react';
import Logo from '../components/Logo';
import NewsBottomNav from '../components/NewsBottomNav';
import NewsPostCard from '../components/NewsPostCard';

export default function TradeNews() {
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [session, setSession] = useState<any>(null);
  const [mode, setMode] = useState<'register'|'login'>('register');
  const [captcha, setCaptcha] = useState<any>({});
  const [auth, setAuth] = useState({username: '', password: '', captchaAnswer: ''});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('news-session');
    if (stored) setSession(JSON.parse(stored));
    setStep(Number(localStorage.getItem('trade-intro') || 0));
    setReady(true);
  }, []);
  useEffect(() => {
    if (mode === 'register' && !captcha.token) void fetch('/api/news/captcha').then(response => response.json()).then(setCaptcha);
  }, [mode, captcha.token]);
  useEffect(() => { if (session) void loadPosts(session); }, [session]);

  async function loadPosts(current = session) {
    const response = await fetch('/api/news/posts', {headers: {Authorization: `Bearer ${current.token}`}});
    if (response.status === 401) {
      localStorage.removeItem('news-session');
      setSession(null);
      return;
    }
    if (response.ok) setPosts(await response.json());
  }
  function next() {
    const value = step + 1;
    setStep(value);
    localStorage.setItem('trade-intro', String(value));
  }
  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch(mode === 'register' ? '/api/news/register' : '/api/news/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...auth, captchaToken: captcha.token})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (mode === 'register') {
        setSuccess(true);
        return;
      }
      localStorage.setItem('news-session', JSON.stringify(data));
      setSession(data);
    } catch (reason) {
      setError((reason as Error).message);
      setCaptcha({});
    } finally {
      setLoading(false);
    }
  }

  if (!ready) return null;
  if (!session && step < 2) return <main className="trade-onboarding"><Logo/><section>
    <Newspaper className="intro-main-icon"/><span>مرحله {step + 1} از ۲</span>
    <h1>{step ? 'حساب مستقل خود را بسازید' : 'شبکه اجتماعی بازرگانان'}</h1>
    <p>{step ? 'فقط یک نام کاربری و رمز عبور نیاز دارید.' : 'پست‌های تجاری، تصاویر، تجربه‌ها و اخبار بازار را با دیگران به اشتراک بگذارید.'}</p>
    <button onClick={next}>{step ? 'ورود و ثبت‌نام' : 'مرحله بعد'}</button>
  </section></main>;
  if (!session) return <main className={`trade-auth ${loading ? 'is-loading' : ''}`}>
    {loading && <div className="signup-loading"><LoaderCircle/><b>در حال پردازش…</b></div>}
    <form onSubmit={submitAuth}>{success ? <div className="signup-success">
      <h2>حساب شما ساخته شد</h2><button type="button" onClick={() => {setSuccess(false); setMode('login');}}>ورود به حساب</button>
    </div> : <>
      <Logo/><div className="auth-tabs">
        <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>ثبت‌نام</button>
        <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>ورود</button>
      </div>
      <label>نام کاربری<input required dir="ltr" pattern="[A-Za-z0-9_]{3,30}" value={auth.username} onChange={event => setAuth({...auth, username: event.target.value})}/></label>
      <label>رمز عبور<input required type="password" minLength={8} value={auth.password} onChange={event => setAuth({...auth, password: event.target.value})}/></label>
      {mode === 'register' && <label className="captcha-box">کپچا <b>{captcha.question || '...'}</b><input required value={auth.captchaAnswer} onChange={event => setAuth({...auth, captchaAnswer: event.target.value})}/></label>}
      {error && <p className="form-error">{error}</p>}<button>{mode === 'register' ? 'ساخت حساب' : 'ورود'}</button>
    </>}</form>
  </main>;

  return <main className="news-shell">
    <section className="explore-feed">
      <header><div><Sparkles/><h1>اکسپلور بازرگانان</h1></div><p>تازه‌ترین تجربه‌ها و خبرهای جامعه تجاری</p></header>
      {posts.map(post => <NewsPostCard key={post.id} post={post} token={session.token} onChange={() => loadPosts()}/>)}
      {!posts.length && <div className="empty-social"><Newspaper/><p>هنوز پستی منتشر نشده است.</p></div>}
    </section>
    <NewsBottomNav userId={session.user.id}/>
  </main>;
}
