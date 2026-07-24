'use client';import{useEffect}from'react';
export default function LandingAnimations(){useEffect(()=>{let active=true;void import('aos').then(({default:AOS})=>{if(active)AOS.init({duration:750,once:true,offset:70,easing:'ease-out-cubic'})});return()=>{active=false}},[]);return null}
