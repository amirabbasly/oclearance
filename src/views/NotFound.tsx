import{Home,Search}from'lucide-react';import{Link}from'react-router-dom';import Footer from'../components/Footer';
export default function NotFound(){return <><main className="page-404"><span>۴۰۴</span><Search/><h1>صفحه مورد نظر پیدا نشد</h1><p>ممکن است نشانی تغییر کرده باشد یا صفحه حذف شده باشد.</p><Link className="btn gold" to="/"><Home/> بازگشت به صفحه اصلی</Link></main><Footer/></>}
