'use client';
import {ChevronDown, Mail, MapPin, Menu, Phone, X} from 'lucide-react';
import {Link, useLocation} from 'react-router-dom';
import {useState} from 'react';
import Logo from './Logo';
import LanguageSwitcher from './LanguageSwitcher';
import {calculators} from '../data/calculators';
import {useI18n} from '../i18n/I18nContext';

export default function Header() {
  const {pathname} = useLocation();
  const [mobile, setMobile] = useState(false);
  const {t} = useI18n();
  const links = [
    ['/', t('home')],
    ['/#services', t('services')],
    ['/about', t('about')],
    ['/blog', t('blog')],
    ['/news', t('news')],
    ['/contact', t('contact')]
  ];

  if (pathname.startsWith('/news')) {
    return <div className="news-language-bar"><Logo/><span>زبان انگلیسی و عربی به‌زودی</span></div>;
  }

  return <>
    <div className="top"><span>{t('freeConsult')}</span><div>
      <span><Mail/>info@oclearance.com</span>
      <span><Phone/>021-91006662</span>
      <span><MapPin/>تهران، پاسداران</span>
    </div></div>
    <header>
      <Logo/>
      <nav className={mobile ? 'mobile-open' : ''}>
        {links.map(([url, label]) => <Link key={url} className={pathname === url ? 'on' : ''} to={url} onClick={() => setMobile(false)}>
          {label}{url === '/news' && <span className="new-badge">جدید</span>}
        </Link>)}
        <div className="calc-menu">
          <Link to="/calculators">{t('calculator')}<ChevronDown/></Link>
          <div className="calc-dropdown">{calculators.map(item => <Link key={item.slug} to={`/calculators/${item.slug}`}><item.icon/>{item.title}</Link>)}</div>
        </div>
      </nav>
      <LanguageSwitcher/>
      <button className="hamb" onClick={() => setMobile(!mobile)}>{mobile ? <X/> : <Menu/>}</button>
    </header>
    {mobile && <button className="drawer-backdrop" onClick={() => setMobile(false)} aria-label="بستن منو"/>}
  </>;
}
