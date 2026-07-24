'use client';
import {FormEvent, useEffect, useState} from 'react';
import {ArrowRight, CalendarDays, Camera, ImagePlus, LoaderCircle, Pencil, Send, UserCheck, UserPlus, X} from 'lucide-react';
import {Link, useParams} from 'react-router-dom';
import NewsBottomNav from '../components/NewsBottomNav';
import NewsPostCard from '../components/NewsPostCard';

export default function NewsProfile() {
  const {id} = useParams();
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [editing, setEditing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState({displayName: '', bio: '', avatarUrl: ''});
  const [avatarFile, setAvatarFile] = useState<File|null>(null);
  const [post, setPost] = useState({title: '', content: ''});
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    const current = JSON.parse(localStorage.getItem('news-session') || 'null');
    setSession(current);
    if (current) void load(current);
  }, [id]);

  async function load(current = session) {
    if (!current) return;
    const headers = {Authorization: `Bearer ${current.token}`};
    const [profileResponse, postsResponse] = await Promise.all([
      fetch(`/api/news/profile?id=${id}`, {headers}),
      fetch(`/api/news/posts?author=${id}`, {headers})
    ]);
    if (profileResponse.ok) {
      const data = await profileResponse.json();
      setProfile(data);
      setEdit({displayName: data.display_name || '', bio: data.bio || '', avatarUrl: data.avatar_url || ''});
    }
    if (postsResponse.ok) setPosts(await postsResponse.json());
  }
  async function upload(selected: File[]) {
    if (!selected.length) return [];
    const form = new FormData();
    selected.forEach(file => form.append('files', file));
    const response = await fetch('/api/news/upload', {method: 'POST', headers: {Authorization: `Bearer ${session.token}`}, body: form});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data.urls as string[];
  }
  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const avatarUrl = avatarFile ? (await upload([avatarFile]))[0] : edit.avatarUrl;
      const response = await fetch('/api/news/profile', {
        method: 'PATCH',
        headers: {Authorization: `Bearer ${session.token}`, 'Content-Type': 'application/json'},
        body: JSON.stringify({...edit, avatarUrl})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setEditing(false); setAvatarFile(null); await load();
    } catch (reason) { setError((reason as Error).message); } finally { setBusy(false); }
  }
  async function publish(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const images = await upload(files);
      const response = await fetch('/api/news/posts', {
        method: 'POST',
        headers: {Authorization: `Bearer ${session.token}`, 'Content-Type': 'application/json'},
        body: JSON.stringify({...post, images})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setPost({title: '', content: ''}); setFiles([]); setCreating(false); await load();
    } catch (reason) { setError((reason as Error).message); } finally { setBusy(false); }
  }
  async function toggleFollow() {
    setBusy(true);
    const response = await fetch('/api/news/follow', {
      method: 'POST',
      headers: {Authorization: `Bearer ${session.token}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({userId: id})
    });
    if (response.ok) await load();
    setBusy(false);
  }

  if (!session) return <div className="profile-empty"><Link to="/news">ابتدا وارد شوید</Link></div>;
  return <main className="news-shell"><section className="profile-page">
    <header><Link to="/news"><ArrowRight/></Link><div><h2>{profile?.display_name || 'پروفایل'}</h2><small>@{profile?.username}</small></div></header>
    <section className="profile-cover">
      <div className="profile-avatar">{profile?.avatar_url ? <img src={profile.avatar_url} alt={profile.display_name}/> : profile?.display_name?.[0] || 'ک'}</div>
    </section>
    <section className="profile-info">
      <div className="profile-actions">{profile?.is_me
        ? <><button onClick={() => setEditing(true)}><Pencil/>ویرایش پروفایل</button><button className="primary" onClick={() => setCreating(!creating)}><ImagePlus/>پست جدید</button></>
        : <button className={profile?.is_following ? 'following' : 'primary'} disabled={busy} onClick={toggleFollow}>{profile?.is_following ? <UserCheck/> : <UserPlus/>}{profile?.is_following ? 'دنبال می‌کنید' : 'دنبال کردن'}</button>}
      </div>
      <h1>{profile?.display_name}</h1><span>@{profile?.username}</span>
      <p>{profile?.bio || 'عضو شبکه بازرگانان اوکلیرنس'}</p>
      <small><CalendarDays/>عضویت از {profile?.created_at && new Date(profile.created_at).toLocaleDateString('fa-IR')}</small>
      <div className="profile-stats">
        <div><b>{profile?.post_count || 0}</b><span>پست</span></div>
        <div><b>{profile?.follower_count || 0}</b><span>دنبال‌کننده</span></div>
        <div><b>{profile?.following_count || 0}</b><span>دنبال‌شونده</span></div>
      </div>
    </section>
    {creating && profile?.is_me && <form className="profile-composer" onSubmit={publish}>
      <div className="form-title"><h3>ساخت پست جدید</h3><button type="button" onClick={() => setCreating(false)}><X/></button></div>
      <input required maxLength={160} placeholder="عنوان پست" value={post.title} onChange={event => setPost({...post, title: event.target.value})}/>
      <textarea required maxLength={3000} placeholder="متن پست…" value={post.content} onChange={event => setPost({...post, content: event.target.value})}/>
      <div className="selected-files">{files.map((file, index) => <span key={`${file.name}-${index}`}>{file.name}<button type="button" onClick={() => setFiles(files.filter((_, item) => item !== index))}><X/></button></span>)}</div>
      <div><label><ImagePlus/>انتخاب تصویر<input hidden type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={event => setFiles(Array.from(event.target.files || []).slice(0, 6))}/></label><button className="primary" disabled={busy}>{busy ? <LoaderCircle className="spin"/> : <Send/>}انتشار</button></div>
    </form>}
    {error && <p className="feed-error">{error}</p>}
    <nav><b>پست‌ها</b></nav>
    {posts.map(item => <NewsPostCard key={item.id} post={item} token={session.token} onChange={() => load()}/>)}
    {!posts.length && <div className="empty-social"><p>هنوز پستی منتشر نشده است.</p></div>}
    {editing && <div className="profile-modal-backdrop"><form className="profile-edit-modal" onSubmit={saveProfile}>
      <div className="form-title"><h2>ویرایش پروفایل</h2><button type="button" onClick={() => setEditing(false)}><X/></button></div>
      <label className="avatar-picker"><div>{avatarFile ? <img src={URL.createObjectURL(avatarFile)} alt="پیش‌نمایش"/> : profile?.avatar_url ? <img src={profile.avatar_url} alt="آواتار"/> : <Camera/>}</div><span>تغییر تصویر پروفایل</span><input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setAvatarFile(event.target.files?.[0] || null)}/></label>
      <label>نام نمایشی<input required maxLength={60} value={edit.displayName} onChange={event => setEdit({...edit, displayName: event.target.value})}/></label>
      <label>بیو<textarea maxLength={300} value={edit.bio} onChange={event => setEdit({...edit, bio: event.target.value})}/><small>{edit.bio.length}/۳۰۰</small></label>
      <button className="primary" disabled={busy}>{busy ? 'در حال ذخیره…' : 'ذخیره تغییرات'}</button>
    </form></div>}
  </section><NewsBottomNav userId={session.user.id}/></main>;
}
