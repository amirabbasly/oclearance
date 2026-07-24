'use client';
import{useEffect,useState}from'react';import{BrowserRouter}from'react-router-dom';import App from'./App';import ErrorBoundary from'./components/ErrorBoundary';import{I18nProvider}from'./i18n/I18nContext';
export default function ClientApp(){const[mounted,setMounted]=useState(false);useEffect(()=>{setMounted(true);return undefined},[]);if(!mounted)return <div className="app-loading">در حال بارگذاری اوکلیرنس…</div>;return <ErrorBoundary><BrowserRouter><I18nProvider><App/></I18nProvider></BrowserRouter></ErrorBoundary>}
