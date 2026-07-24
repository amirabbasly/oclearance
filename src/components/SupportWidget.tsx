import {Bot, Headphones, MapPin, Phone, X} from 'lucide-react';
import {Link, useLocation} from 'react-router-dom';
import {useState} from 'react';

export default function SupportWidget() {
  const [open, setOpen] = useState(false);
  const {pathname} = useLocation();
  if (pathname.startsWith('/news')) return null;
  return <>
    <div className="support-actions">
      <Link to="/assistant" className="ai-fab"><Bot/><span>چت هوشمند</span></Link>
      <button className="support-fab" onClick={() => setOpen(true)}><Headphones/><span>اطلاعات تماس</span></button>
    </div>
    {open && <div className="modal-backdrop" onClick={() => setOpen(false)}>
      <section className="support-modal" onClick={event => event.stopPropagation()}>
        <button className="modal-close" onClick={() => setOpen(false)}><X/></button>
        <div className="support-icon"><Headphones/></div>
        <h2>پشتیبانی اوکلیرنس</h2><p>کارشناسان ما آماده پاسخ‌گویی به شما هستند.</p>
        <a href="tel:09122229979"><Phone/>09122229979</a>
        <a href="tel:02191006662"><Phone/>021-91006662</a>
        <div className="branch-list"><h3>نشانی شعب</h3>
          <p><MapPin/>تهران، پاسداران، خیابان رحمانیان غربی، پلاک ۷ و ۱۴</p>
          <p><MapPin/>بوشهر، منطقه ویژه اقتصادی، بلوار خلیج فارس</p>
          <p><MapPin/>دبی، Business Bay، برج Bay Square، دفتر ۱۴۰۸</p>
        </div>
      </section>
    </div>}
  </>;
}
