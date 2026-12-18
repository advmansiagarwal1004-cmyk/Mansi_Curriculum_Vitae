import React,{useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import '@fontsource/playfair-display/latin-400.css'
import '@fontsource/playfair-display/latin-400-italic.css'
import '@fontsource/montserrat/latin-500.css'
import './style.css'
import {profile as p} from './content'
gsap.registerPlugin(ScrollTrigger)
const range=n=>Array.from({length:n},(_,i)=>i)
function Waves(){
 return <svg className="waves" viewBox="0 0 1200 300" aria-hidden="true">{range(38).map(i=><path key={i} d={`M-50 ${190+i} C300 ${320-i*7} 390 ${-160+i*14} 640 ${170-i*2} S960 ${400-i*11} 1260 ${10+i*5}`}/>)}</svg>
}
function Laurel(){
 return <svg className="laurel" viewBox="0 0 400 400" aria-hidden="true">{[1,-1].map(s=><g key={s} transform={`translate(200 200) scale(${s} 1)`}>
 <path d="M-12 168 Q206 148 130 -60 Q114 -102 74 -126" fill="none" stroke="currentColor"/>
 {range(17).map(i=><g key={i} transform={`rotate(${i*8.4}) translate(0 156)`}><path d="M0 0Q12 -22 36 -23Q23 -3 0 0M0 0Q18 1 31 23Q6 20 0 0"/></g>)}</g>)}</svg>
}
function Rows({items}){
 return items.map(([title,body])=><details key={title}><summary>{title}</summary><p>{body}</p></details>)
}
function Art({type}){
 const custom=type==='portrait'&&p.portrait
 return <div aria-hidden="true" className={'plate '+type+(custom?' real':'')} style={{backgroundImage:'url('+ (custom||'art/engravings.png')+')',...(custom?{backgroundSize:'cover',backgroundPosition:'center'}:{})}}/>
}
function Theme(){
 const [light,set]=React.useState(()=>{try{return localStorage.getItem('ma-theme')==='light'}catch{return false}})
 useLayoutEffect(()=>{
 document.documentElement.dataset.theme=light?'light':'dark'
 try{localStorage.setItem('ma-theme',light?'light':'dark')}catch{}
 },[light])
 return <button className="mode" onClick={()=>set(!light)} aria-label={'Switch to '+(light?'dark':'light')+' mode'}>{light?'☾ Dark':'☀ Light'}</button>
}
import Gallery from './Gallery'
import {institutes} from './content'
const pages=['Home','Perspective','Experience','Articles','Institutes','Journal','Education','Achievements','Contact']
function App(){
 const [index,set]=React.useState(0)
 const ref=React.useRef()
 function go(i){
 ref.current.children[i]?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 useLayoutEffect(()=>{
 const sections=Array.from(ref.current.children)
 function track(){
 const middle=window.innerHeight/2
 set(sections.reduce((n,el,i)=>el.getBoundingClientRect().top<=middle?i:n,0))
 }
 const observer=new ResizeObserver(track)
 sections.forEach(el=>observer.observe(el))
 window.addEventListener('scroll',track,{passive:true})
 track()
 return ()=>{observer.disconnect();window.removeEventListener('scroll',track)}
 },[])
 return <>
 <Theme/><nav><button aria-label="Previous chapter" disabled={!index} onClick={()=>go(index-1)}>↑</button><span>{index+1} / 9　{pages[index]}</span><button aria-label="Next chapter" disabled={index===8} onClick={()=>go(index+1)}>↓</button></nav>
 <div className="rail" ref={ref}>
 <section className="hero dark"><Waves/><Art type="portrait"/><header>M<span/>A</header>
 <div className="title"><h1>{p.name.split(' ')[0]}<br/>{p.name.split(' ').slice(1).join(' ')}</h1><em>{p.motto}</em><small>{p.translation}</small></div>
 <footer>Scroll ↓</footer>{!p.portrait&&<aside>Illustrative portrait</aside>}</section>
 <section className="reverse"><Art type="clerk"/><div className="copy"><small>01 / Perspective</small><h2>Who can bind a company?</h2><p>{p.intro}</p></div></section>
 <section className="dark"><div className="copy"><small>02 / Experience</small><Rows items={p.experience}/></div>
 <div className="trade"><Art type="merchant"/></div></section>

 <Gallery items={p.articles}/>
 <Gallery org items={institutes}/>
 <section className="journal"><div className="copy"><small>05 / Research & writing</small><h2>The Journal</h2></div><div className="papers">{p.journal.map(([kind,title,body])=><article key={title}><small>{kind}</small><h3>{title}</h3><p>{body}</p></article>)}</div></section>
 <section className="dark center"><Waves/><div className="copy"><small>06 / Education</small><h2>{p.education[0]}</h2><em>{p.education[1]}</em><p>{p.education[2]}</p></div></section>
 <section><div className="medal"><Laurel/><i>M | A</i></div><div className="copy"><small>07 / Advocacy & leadership</small><h2>Beyond the brief</h2>{p.awards.map(([a,b])=><article key={a}><h3>{a}</h3>{b}</article>)}</div></section>
 <section className="center dark"><Waves/><div className="copy"><small>08 / Correspondence</small><h2>{p.name}</h2>
 {p.email&&<a href={'mailto:'+p.email}>Email me ↗</a>}{p.cv&&<a href={p.cv} download>Download CV ↓</a>}
 {!p.email&&!p.cv&&<p>Portfolio preview · Contact details and CV to follow.</p>}</div></section>
 </div></>
}
createRoot(document.getElementById('root')).render(<App/>)
import './lotus.js'
