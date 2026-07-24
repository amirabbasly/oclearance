'use client';
import {useEffect, useState} from 'react';
import {ArrowRight, Bookmark} from 'lucide-react';
import {Link} from 'react-router-dom';
import NewsPostCard from '../components/NewsPostCard';
import NewsBottomNav from '../components/NewsBottomNav';

export default function NewsSaved() {
  const [session, setSession] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const load = async (current = session) => {
    if (!current) return;
    const response = await fetch('/api/news/posts?saved=1', {headers: {Authorization: `Bearer ${current.token}`}});
    if (response.ok) setPosts(await response.json());
  };
  useEffect(() => {
    const current = JSON.parse(localStorage.getItem('news-session') || 'null');
    setSession(current);
    void load(current);
  }, []);
  if (!session) return <div className="profile-empty"><Link to="/news">ابتدا وارد شوید</Link></div>;
  return <main className="news-shell"><section className="profile-page">
    <header><Link to="/news"><ArrowRight/></Link><div><h2>پست‌های ذخیره‌شده</h2><small>{posts.length} پست</small></div></header>
    {!posts.length && <div className="empty-social"><Bookmark/><p>هنوز پستی ذخیره نکرده‌اید.</p></div>}
    {posts.map(post => <NewsPostCard key={post.id} post={post} token={session.token} onChange={() => load()}/>)}
  </section><NewsBottomNav userId={session.user.id}/></main>;
}
