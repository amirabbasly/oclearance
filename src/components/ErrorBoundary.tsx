import React from 'react';
type State={error:Error|null};
export default class ErrorBoundary extends React.Component<React.PropsWithChildren,State>{
  state:State={error:null};
  static getDerivedStateFromError(error:Error){return{error}}
  componentDidCatch(error:Error,info:React.ErrorInfo){console.error('Application render error:',error,info)}
  render(){if(this.state.error)return <main className="runtime-error"><h1>خطا در نمایش صفحه</h1><p>{this.state.error.message}</p><button className="btn gold" onClick={()=>location.reload()}>بارگذاری مجدد</button></main>;return this.props.children}
}
