// Optional decorative borders for the master portfolio. Import once from main.jsx.
const style=document.createElement('style')
style.textContent=`
.botanical{position:absolute;width:min(36vw,420px);aspect-ratio:1;pointer-events:none;color:#d4af69;opacity:.87}
.botanical svg{display:block;width:100%;height:100%;overflow:visible}
.botanical.left{left:0;top:50%;transform:translate(-50%,-50%)}
.botanical.right{right:0;top:50%;transform:translate(50%,-50%)}
[data-theme=light] .botanical{color:#89591a}
section:has(.botanical) .copy{width:66%}
section:has(.botanical) .waves{opacity:.10}
section:has(.botanical) h2{font-size:clamp(36px,5.7vw,104px)}
@media(max-width:760px){.botanical{width:48vw}.botanical.left{top:17%}.botanical.right{top:83%}section:has(.botanical){padding-block:30vw}section:has(.botanical) .copy{width:94%}}
`
document.head.append(style)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const leaf='<path d="M0 0 Q-9 -10 0 -24 Q9 -10 0 0 Z M0 0V-20" />'
const vine=repeat(2,i=>`<g transform="scale(${i?-1:1} 1)"><path d="M0 -55 Q2 -93 17 -107 T22 -145 Q17 -160 9 -153 T16 -145"/><g transform="translate(9 -97) rotate(30)">${leaf}</g><g transform="translate(24 -123) rotate(36) scale(.72)">${leaf}</g><circle cx="16" cy="-145" r="2" fill="currentColor"/></g>`)
const lotus=repeat(5,i=>`<g transform="translate(0 -132) rotate(${(i-2)*24}) scale(.72 ${1.5-.28*Math.abs(i-2)})">${leaf}</g>`)
const design=`<svg viewBox="-200 -200 400 400" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.25">
${[39,45,52,173,178,192].map(r=>'<circle r="'+r+'"/>').join('')}
${repeat(96,i=>'<circle transform="rotate('+i*3.75+')" cy="-185" r="2" fill="currentColor"/>')}
${repeat(16,i=>'<g transform="rotate('+i*22.5+')">'+vine+lotus+'<path d="M0 -52V-132"/><circle cy="-132" r="3" fill="currentColor"/><g transform="translate(0 -8)">'+leaf+'</g></g>')}
</svg>`
function mountLotus(){
 const sections=document.querySelectorAll('section.center')
 if(!sections.length){requestAnimationFrame(mountLotus);return}
 const ornaments=Array.from(sections,(section,i)=>{
 const el=document.createElement('div')
 el.className='botanical '+(i?'right':'left')
 el.innerHTML=design
 section.append(el)
 return el.firstElementChild
 })
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let frame
 function draw(){
 frame=0
 ornaments.forEach((svg,i)=>{
 const rect=svg.parentElement.getBoundingClientRect()
 const progress=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)))
 svg.style.transform='rotate('+(reduced.matches?0:(i?-1:1)*progress*100)+'deg)'
 })
 }
 function queue(){if(!frame)frame=requestAnimationFrame(draw)}
 window.addEventListener("scroll",queue,{passive:true})
 addEventListener('resize',queue)
 reduced.addEventListener('change',queue)
 draw()
}
mountLotus()
