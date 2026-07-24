'use client';
import {Bookmark, Compass, Home, Search, UserRound} from 'lucide-react';
import {Link, useLocation} from 'react-router-dom';

export default function NewsBottomNav({userId}: {userId: string}) {
  const {pathname} = useLocation();
  const item = (to: string, label: string, icon: React.ReactNode) =>
    <Link to={to} className={pathname === to ? 'active' : ''} aria-label={label}>{icon}<span>{label}</span></Link>;
  return <nav className="news-bottom-nav">
    {item('/news', 'خانه', <Home/>)}
    {item('/news', 'جستجو', <Search/>)}
    <Link to="/news" className="nav-brand" aria-label="اکسپلور"><img src="/logo.png" alt="اکسپلور اوکلیرنس"/><Compass/></Link>
    {item('/news/saved', 'ذخیره‌ها', <Bookmark/>)}
    {item(`/news/profile/${userId}`, 'پروفایل', <UserRound/>)}
  </nav>;
}
