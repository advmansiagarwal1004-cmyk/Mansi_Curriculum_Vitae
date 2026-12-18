import React from 'react'
export default function Gallery({items,org=false}){
 const [i,set]=React.useState(0)
 const ref=React.useRef()
 function go(index){
  const node=ref.current
  node.scrollTo({left:node.clientWidth*index,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 return <section className={'gallery '+(org?'dark':'')} aria-label={org?'Institutes':'Articles'}>
 <div className="intro"><small>{org?'04 / Affiliations & study':'03 / Dailyhunt · Truth & Youth'}</small>
 <h2>{org?'Institutes I’m a part of':'Articles'}</h2>
 <div className="controls"><button aria-label="Previous card" disabled={!i} onClick={()=>go(i-1)}>←</button>
 <span aria-live="polite">{String(i+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span>
 <button aria-label="Next card" disabled={i===items.length-1} onClick={()=>go(i+1)}>→</button></div>
 <div className="hint">Scroll horizontally through {org?'institutes':'articles'}</div></div>
 <div className="deck" tabIndex={0} ref={ref} aria-label="Horizontal cards" onScroll={e=>set(Math.max(0,Math.min(items.length-1,Math.round(e.target.scrollLeft/e.target.clientWidth))))}>
 {items.map(([title,tag,desc,logo,photo],j)=><article key={title}>
 {org?<><img className="cover" src={'org/'+photo} alt=""/><img className="logo" src={'org/'+logo} alt={title+' logo'}/></>:<div className="columnArt" role="img" aria-label={desc} style={{backgroundPosition:'center '+(j*25)+'%'}}/>}
 <div className="caption"><small>{tag}</small><h3>{title}</h3>{org?<p>{desc}</p>:<>{logo&&<p>{logo}</p>}<p className="byline">Mansi Agarwal　·　Dailyhunt, 2023</p></>}</div>
 </article>)}
 </div></section>
}
