import { useEffect, useRef, useState } from 'react'

// ─── CSS ───────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400&display=swap');

  :root {
    --gold: #c9a84c;
    --ink: #0f0a06;
    --paper: #faf8f3;
    --font-display: 'Cormorant Garamond', serif;
    --font-body: 'Jost', sans-serif;
  }

  .reveal { opacity:0; transform:translateY(18px); transition:opacity 0.75s ease,transform 0.75s ease; }
  .reveal.visible { opacity:1; transform:translateY(0); }

  .g-card:focus-visible { outline: 2px solid var(--gold); outline-offset:2px; }

  .lb-backdrop {
    position:fixed; inset:0; z-index:9999;
    background:rgba(10,6,2,0);
    backdrop-filter:blur(0px);
    transition: background 0.45s ease, backdrop-filter 0.45s ease;
    display:flex; align-items:center; justify-content:center;
    pointer-events:none;
  }
  .lb-backdrop.open {
    background:rgba(10,6,2,0.88);
    backdrop-filter:blur(6px);
    pointer-events:all;
  }
  .lb-panel {
    position:relative;
    width:min(900px,95vw);
    max-height:90vh;
    overflow:hidden;
    background:#1a1108;
    border:1px solid rgba(201,168,76,0.18);
    display:grid;
    grid-template-columns:1fr 1fr;
    opacity:0; transform:translateY(24px) scale(0.98);
    transition: opacity 0.4s ease 0.05s, transform 0.45s cubic-bezier(0.25,0.46,0.45,0.94) 0.05s;
  }
  .lb-backdrop.open .lb-panel { opacity:1; transform:translateY(0) scale(1); }
  .lb-visual { position:relative; overflow:hidden; min-height:380px; }
  .lb-info {
    padding:3rem 2.5rem;
    display:flex; flex-direction:column; justify-content:flex-start;
    overflow-y:auto;
    border-left:1px solid rgba(201,168,76,0.12);
    gap:0;
  }
  .lb-close {
    position:absolute; top:1.25rem; right:1.25rem;
    background:rgba(15,10,6,0.7); border:1px solid rgba(201,168,76,0.25);
    color:var(--gold); width:36px; height:36px;
    border-radius:50%; cursor:pointer; z-index:10;
    display:flex; align-items:center; justify-content:center;
    font-family:var(--font-body); font-size:14px;
    transition:background 0.25s ease, transform 0.25s ease;
  }
  .lb-close:hover { background:rgba(201,168,76,0.15); transform:rotate(90deg); }
  .lb-tag { font-family:var(--font-body); font-size:9px; letter-spacing:0.4em; text-transform:uppercase; color:var(--gold); margin-bottom:1rem; display:block; }
  .lb-title { font-family:var(--font-display); font-weight:300; font-size:clamp(1.6rem,3vw,2.4rem); color:var(--paper); line-height:1.15; letter-spacing:-0.01em; margin:0 0 1.5rem; }
  .lb-divider { width:2rem; height:1px; background:var(--gold); opacity:0.5; margin-bottom:1.5rem; }
  .lb-body { font-family:var(--font-body); font-size:0.88rem; font-weight:300; color:rgba(250,248,243,0.55); line-height:1.9; margin-bottom:2rem; }
  .lb-meta { display:flex; flex-direction:column; gap:0.7rem; }
  .lb-meta-row { display:flex; justify-content:space-between; align-items:baseline; border-bottom:1px solid rgba(201,168,76,0.08); padding-bottom:0.6rem; }
  .lb-meta-label { font-family:var(--font-body); font-size:8px; letter-spacing:0.35em; text-transform:uppercase; color:rgba(201,168,76,0.4); }
  .lb-meta-value { font-family:var(--font-display); font-size:0.95rem; font-weight:300; color:rgba(250,248,243,0.75); letter-spacing:0.01em; }
  .lb-nav {
    position:absolute; top:50%; transform:translateY(-50%);
    background:rgba(15,10,6,0.6); border:1px solid rgba(201,168,76,0.2);
    color:var(--gold); width:38px; height:38px;
    display:flex; align-items:center; justify-content:center;
    cursor:pointer; font-size:16px; z-index:10;
    transition:background 0.25s ease;
  }
  .lb-nav:hover { background:rgba(201,168,76,0.15); }
  .lb-nav.prev { left:1rem; }
  .lb-nav.next { right:1rem; }

  @media(max-width:640px){
    .lb-panel { grid-template-columns:1fr; }
    .lb-visual { min-height:220px; }
    .lb-info { padding:2rem 1.5rem; border-left:none; border-top:1px solid rgba(201,168,76,0.12); }
    .lb-nav { display:none; }
  }
`

// ─── SVG Visuals ───────────────────────────────────────────────────────────
function PourVisual() {
  return (
    <svg viewBox="0 0 400 520" style={{width:'100%',height:'100%'}} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="p-glow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0f0a06" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="p-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e4c97a" />
          <stop offset="60%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#7a5a1a" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="#1a1108" />
      {[140,115,90,65,42].map((r,i)=>(<circle key={i} cx="200" cy="290" r={r} fill="none" stroke="#c9a84c" strokeWidth="0.6" strokeOpacity={0.06+i*0.04}/>))}
      <rect width="400" height="520" fill="url(#p-glow)" />
      <path d="M200 60 C202 120,208 180,210 240 C212 300,205 330,200 370 C195 330,188 300,190 240 C192 180,198 120,200 60Z" fill="#c9a84c" fillOpacity="0.55"/>
      <path d="M200 60 C201 120,204 180,205 240 C206 300,202 330,200 370 C198 330,194 300,195 240 C196 180,199 120,200 60Z" fill="#e4c97a" fillOpacity="0.4"/>
      <ellipse cx="200" cy="370" rx="72" ry="22" fill="#3d2b18"/>
      <ellipse cx="200" cy="368" rx="62" ry="16" fill="url(#p-core)" fillOpacity="0.7"/>
      {[80,100,122,146].map((r,i)=>(<ellipse key={i} cx="200" cy="370" rx={r} ry={r*0.28} fill="none" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity={0.18-i*0.03}/>))}
      <path d="M155 60 L175 60 L180 100 L170 100Z" fill="#2a1d10"/>
      <path d="M220 58 L242 58 L238 100 L216 100Z" fill="#2a1d10"/>
      <rect x="170" y="40" width="60" height="22" rx="4" fill="#2a1d10"/>
      {[[-18,0],[0,-10],[18,0]].map(([dx],i)=>(<path key={i} d={`M${200+dx} 38 C${202+dx} 20,${196+dx} 10,${200+dx} 0`} fill="none" stroke="#c9a84c" strokeWidth="1.2" strokeOpacity="0.25" strokeLinecap="round"/>))}
      {[[60,150],[330,200],[80,320],[340,420],[120,460],[310,130]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="1.5" fill="#c9a84c" fillOpacity={0.2+(i%3)*0.1}/>))}
    </svg>
  )
}

function BeanVisual() {
  return (
    <svg viewBox="0 0 560 340" style={{width:'100%',height:'100%'}} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="b-bg" cx="40%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#3d2b18" stopOpacity="0.6"/>
          <stop offset="100%" stopColor="#1a1108" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="560" height="340" fill="#1a1108"/>
      <rect width="560" height="340" fill="url(#b-bg)"/>
      {[0,1,2,3,4,5].map(i=>(<ellipse key={i} cx="220" cy="170" rx={180-i*25} ry={110-i*15} fill="none" stroke="#c9a84c" strokeWidth="0.6" strokeOpacity={0.06+i*0.03}/>))}
      <g transform="translate(200,100) rotate(-18)">
        <ellipse cx="0" cy="0" rx="88" ry="58" fill="#3d2b18"/>
        <ellipse cx="0" cy="0" rx="82" ry="52" fill="#5c3d1e"/>
        <path d="M0 -52 C6 -26,6 26,0 52 C-6 26,-6 -26,0 -52Z" fill="#2a1d10" fillOpacity="0.8"/>
        <ellipse cx="-20" cy="-18" rx="22" ry="12" fill="#c9a84c" fillOpacity="0.12" transform="rotate(-20,-20,-18)"/>
      </g>
      {[[360,80,15],[400,200,10],[340,260,12],[440,140,8],[110,240,9]].map(([x,y,r],i)=>(<g key={i} transform={`translate(${x},${y}) rotate(${i*37})`}><ellipse cx="0" cy="0" rx={r} ry={r*0.62} fill="#5c3d1e"/><path d={`M0 ${-r*0.62} C2 0,2 0,0 ${r*0.62}`} fill="#2a1d10" fillOpacity="0.6"/></g>))}
      <rect x="320" y="240" width="200" height="1" fill="#c9a84c" fillOpacity="0.3"/>
      <text x="330" y="230" fontFamily="serif" fontSize="9" fill="#c9a84c" fillOpacity="0.5" letterSpacing="3">YIRGACHEFFE · 1800M</text>
    </svg>
  )
}

function SpaceVisual() {
  return (
    <svg viewBox="0 0 400 340" style={{width:'100%',height:'100%'}} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sp-light" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.12"/>
          <stop offset="100%" stopColor="#0f0a06" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <rect width="400" height="340" fill="#130d07"/>
      <rect x="0" y="260" width="400" height="80" fill="#1a1108"/>
      {[0,1,2,3].map(i=>(<rect key={i} x={i*100} y="0" width="98" height="262" fill={i%2===0?'#1a1108':'#160e06'}/>))}
      {[80,240].map((x,i)=>(<g key={i}><path d={`M${x} 260 L${x} 100 Q${x} 50 ${x+60} 50 Q${x+120} 50 ${x+120} 100 L${x+120} 260Z`} fill="#c9a84c" fillOpacity="0.07"/><path d={`M${x} 260 L${x} 100 Q${x} 50 ${x+60} 50 Q${x+120} 50 ${x+120} 100 L${x+120} 260Z`} fill="none" stroke="#c9a84c" strokeWidth="1" strokeOpacity="0.2"/><line x1={x+60} y1="50" x2={x+60} y2="260" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity="0.15"/><line x1={x} y1="155" x2={x+120} y2="155" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity="0.15"/></g>))}
      <rect width="400" height="340" fill="url(#sp-light)"/>
      <rect x="130" y="210" width="140" height="8" rx="2" fill="#2a1d10"/>
      <rect x="148" y="218" width="8" height="42" fill="#2a1d10"/>
      <rect x="244" y="218" width="8" height="42" fill="#2a1d10"/>
      <path d="M188 195 L192 210 Q200 214 208 210 L212 195Z" fill="#3d2b18"/>
      <ellipse cx="200" cy="195" rx="12" ry="4" fill="#3d2b18"/>
      <ellipse cx="200" cy="194" rx="10" ry="3" fill="#c9a84c" fillOpacity="0.15"/>
      {[100,200,300].map((x,i)=>(<g key={i}><line x1={x} y1="0" x2={x} y2="60" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity="0.3"/><ellipse cx={x} cy="68" rx="10" ry="6" fill="#c9a84c" fillOpacity="0.2"/><ellipse cx={x} cy="68" rx="6" ry="3.5" fill="#c9a84c" fillOpacity="0.4"/></g>))}
    </svg>
  )
}

function CuppingVisual() {
  return (
    <svg viewBox="0 0 400 340" style={{width:'100%',height:'100%'}} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="cup-glow2" cx="50%" cy="45%" r="40%">
          <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.12"/>
          <stop offset="100%" stopColor="#0f0a06" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="400" height="340" fill="#0f0a06"/>
      <rect width="400" height="340" fill="url(#cup-glow2)"/>
      {[[130,140,44],[270,140,44],[200,210,44],[60,230,34],[340,230,34]].map(([cx,cy,r],i)=>(<g key={i}><circle cx={cx} cy={cy} r={r} fill="#2a1d10"/><circle cx={cx} cy={cy} r={r-4} fill="#3d2518"/><circle cx={cx} cy={cy} r={r-8} fill="#5c3010"/><circle cx={cx} cy={cy} r={r-8} fill="#c9a84c" fillOpacity="0.08"/><circle cx={cx} cy={cy} r={r-8} fill="none" stroke="#c9a84c" strokeWidth="1.5" strokeOpacity="0.2"/><path d={`M${cx} ${cy-14} Q${cx+10} ${cy-5} ${cx} ${cy+4} Q${cx-10} ${cy+13} ${cx} ${cy+20}`} fill="none" stroke="#c9a84c" strokeWidth="1" strokeOpacity="0.25" strokeLinecap="round"/></g>))}
      <path d="M310 80 L290 130 Q285 145 278 148 Q268 150 265 143 Q262 136 270 128 L295 75Z" fill="#3d2b18"/>
      <ellipse cx="268" cy="145" rx="10" ry="7" fill="#4a3020"/>
      <text x="20" y="26" fontFamily="serif" fontSize="7" fill="#c9a84c" fillOpacity="0.4" letterSpacing="2">CUPPING NOTES</text>
    </svg>
  )
}

function PastryVisual() {
  return (
    <svg viewBox="0 0 400 520" style={{width:'100%',height:'100%'}} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="pt-warm" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#d4aa60" stopOpacity="0.15"/>
          <stop offset="100%" stopColor="#1a1108" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="#1a1108"/>
      <rect width="400" height="520" fill="url(#pt-warm)"/>
      <rect x="30" y="240" width="340" height="180" rx="4" fill="#2a1d10"/>
      <rect x="30" y="240" width="340" height="4" fill="#3d2b18"/>
      <g transform="translate(200,310)">
        <path d="M-70 20 Q-50 -30 0 -35 Q50 -30 70 20 Q40 50 0 48 Q-40 50 -70 20Z" fill="#8B5e1a"/>
        <path d="M-60 18 Q-40 -22 0 -27 Q40 -22 60 18 Q35 42 0 40 Q-35 42 -60 18Z" fill="#a06c1e"/>
        {[-3,-1,1,3].map((dy,i)=>(<path key={i} d={`M${-50+i*3} ${10+dy} Q0 ${-18+dy} ${50-i*3} ${10+dy}`} fill="none" stroke="#c9a84c" strokeWidth="0.6" strokeOpacity="0.18"/>))}
        <path d="M-30 -10 Q0 -32 30 -10 Q10 -5 0 -8 Q-10 -5 -30 -10Z" fill="#e4c97a" fillOpacity="0.22"/>
      </g>
      <ellipse cx="110" cy="340" rx="28" ry="16" fill="#6b4615"/>
      <ellipse cx="110" cy="337" rx="22" ry="11" fill="#8B5e1a"/>
      <ellipse cx="300" cy="345" rx="22" ry="12" fill="#7a5018"/>
      <ellipse cx="300" cy="343" rx="16" ry="8" fill="#a06c1e"/>
      <rect x="50" y="150" width="120" height="4" rx="2" fill="#3d2b18"/>
      <rect x="220" y="155" width="130" height="10" rx="5" fill="#3d2b18"/>
    </svg>
  )
}

function MorningVisual() {
  return (
    <svg viewBox="0 0 900 280" style={{width:'100%',height:'100%'}} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="mg-sun" cx="30%" cy="50%" r="40%">
          <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.2"/>
          <stop offset="100%" stopColor="#0f0a06" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="280" fill="#130d07"/>
      <rect width="900" height="280" fill="url(#mg-sun)"/>
      <rect x="0" y="190" width="900" height="90" fill="#1a1108"/>
      <path d="M80 280 L80 80 Q80 20 160 20 Q240 20 240 80 L240 280Z" fill="#c9a84c" fillOpacity="0.06"/>
      <path d="M80 280 L80 80 Q80 20 160 20 Q240 20 240 80 L240 280Z" fill="none" stroke="#c9a84c" strokeWidth="1.2" strokeOpacity="0.25"/>
      <line x1="160" y1="20" x2="160" y2="280" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity="0.15"/>
      <line x1="80" y1="150" x2="240" y2="150" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity="0.15"/>
      <ellipse cx="600" cy="192" rx="65" ry="10" fill="#2a1d10"/>
      <rect x="594" y="192" width="12" height="60" fill="#2a1d10"/>
      <path d="M568 178 L574 192 Q590 197 606 192 L612 178Z" fill="#3d2b18"/>
      <ellipse cx="590" cy="178" rx="13" ry="4.5" fill="#3d2b18"/>
      <ellipse cx="590" cy="177" rx="10" ry="3" fill="#c9a84c" fillOpacity="0.18"/>
      {[500,650,780].map((x,i)=>(<g key={i}><line x1={x} y1="0" x2={x} y2="55" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity="0.25"/><path d={`M${x-12} 55 Q${x} 80 ${x+12} 55Z`} fill="#c9a84c" fillOpacity="0.15"/></g>))}
    </svg>
  )
}

// ─── Café Logo SVG (custom, no external fonts/icons) ──────────────────────
function AurumLogo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      {/* Cup body */}
      <path d="M10 18 L14 38 Q14 40 17 40 L31 40 Q34 40 34 38 L38 18Z"
        fill="none" stroke="#c9a84c" strokeWidth="1.5" strokeLinejoin="round"/>
      {/* Handle */}
      <path d="M34 24 Q42 24 42 30 Q42 36 34 36"
        fill="none" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round"/>
      {/* Saucer */}
      <path d="M6 40 Q24 46 42 40" fill="none" stroke="#c9a84c" strokeWidth="1.2" strokeLinecap="round"/>
      {/* Steam wisps */}
      <path d="M18 14 C19 10 17 7 18 4" fill="none" stroke="#c9a84c" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7"/>
      <path d="M24 12 C25 8 23 5 24 2" fill="none" stroke="#c9a84c" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7"/>
      <path d="M30 14 C31 10 29 7 30 4" fill="none" stroke="#c9a84c" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7"/>
    </svg>
  )
}

// ─── Gallery items ─────────────────────────────────────────────────────────
const items = [
  {
    id:1, label:'The Pour', tag:'Craft', Visual:PourVisual, size:'tall',
    detail:{
      subtitle:'Precision in every drop',
      body:'Our baristas train for six months before their first public pour. Each cup begins with a 30-second bloom, allowing the CO₂ to escape and the grounds to fully saturate. The result is a cup that expresses the full arc of the bean — bright citrus at the front, caramel in the body, a long clean finish.',
      meta:[{label:'Brew Method',value:'Pourover · V60'},{label:'Grind Size',value:'600µm · Medium Fine'},{label:'Water Temp',value:'93°C'},{label:'Brew Time',value:'3 min 30 sec'}],
    }
  },
  {
    id:2, label:'Sourcing Trip — Ethiopia', tag:'Origin', Visual:BeanVisual, size:'normal',
    detail:{
      subtitle:'Yirgacheffe, 1800m elevation',
      body:'Twice a year our head of sourcing travels to the Gedeo Zone in southern Ethiopia. The Yirgacheffe region produces some of the world\'s most prized naturals — jasmine, bergamot, stone fruit. We work directly with three family farms, paying above fair-trade rates and co-investing in solar drying infrastructure.',
      meta:[{label:'Region',value:'Yirgacheffe, Gedeo'},{label:'Elevation',value:'1,750 – 2,100m'},{label:'Process',value:'Natural / Sun-dried'},{label:'Harvest',value:'Oct – Jan'}],
    }
  },
  {
    id:3, label:'Pastry Atelier', tag:'Kitchen', Visual:PastryVisual, size:'tall',
    detail:{
      subtitle:'Laminated, never hurried',
      body:'Our pastry kitchen opens at 3am. Every croissant goes through three days of lamination — 27 alternating layers of butter and dough, folded by hand. We source our beurre de tourage from Normandy and stone-mill our own flour from heritage wheat.',
      meta:[{label:'Pastry Chef',value:'Camille Renard'},{label:'Layers',value:'27 (3 tri-folds)'},{label:'Rest Time',value:'48 hours cold'},{label:'Baked Daily',value:'5:30am'}],
    }
  },
  {
    id:4, label:'The Space', tag:'Interior', Visual:SpaceVisual, size:'normal',
    detail:{
      subtitle:'A room that holds time still',
      body:'Designed by studio Mørk & Lys, our interior takes cues from Viennese coffeehouse tradition — high ceilings, arched windows, burnished surfaces. Every table is set 80cm apart. There is no music. Only the sound of conversation, porcelain on marble.',
      meta:[{label:'Designer',value:'Mørk & Lys, Copenhagen'},{label:'Seating',value:'34 covers'},{label:'Opens',value:'7:30am daily'},{label:'Last Order',value:'8:00pm'}],
    }
  },
  {
    id:5, label:'Saturday Cupping', tag:'Events', Visual:CuppingVisual, size:'normal',
    detail:{
      subtitle:'Taste the language of coffee',
      body:'Every Saturday at 10am we hold a guided cupping session for up to eight guests. You will taste five single-origin coffees side by side, learn to identify flavour compounds, and leave with a vocabulary for what\'s in your cup. Led by our Q-grader and sourcing director.',
      meta:[{label:'Every Saturday',value:'10:00 – 11:30am'},{label:'Capacity',value:'8 guests'},{label:'Price',value:'₹1,200 per person'},{label:'Coffees Tasted',value:'5 single origins'}],
    }
  },
  {
    id:6, label:'Morning Light', tag:'Ambience', Visual:MorningVisual, size:'wide',
    detail:{
      subtitle:'The quiet hour before the world wakes',
      body:'Between 7:30 and 9am, when the low sun cuts through our east-facing arches, the room becomes something else entirely. A journalist once described it as "amber suspended in time." We keep the first hour intentionally unhurried — no reservations, no timers on tables.',
      meta:[{label:'Best Light',value:'8:00 – 9:00am'},{label:'Facing',value:'East, Janpath Lane'},{label:'First Guests',value:'7:30am daily'},{label:'As Seen In',value:'Condé Nast Traveller'}],
    }
  },
]

// ─── Lightbox ──────────────────────────────────────────────────────────────
function Lightbox({ item, onClose, onPrev, onNext }) {
  const open = !!item
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key==='Escape') onClose()
      if (e.key==='ArrowRight') onNext()
      if (e.key==='ArrowLeft') onPrev()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose,onPrev,onNext])

  return (
    <div className={`lb-backdrop ${open?'open':''}`} onClick={(e)=>{ if(e.target===e.currentTarget) onClose() }}>
      {item && (
        <div className="lb-panel" role="dialog" aria-modal="true" aria-label={item.label}>
          {/* Visual */}
          <div className="lb-visual">
            <item.Visual />
            <button className="lb-nav prev" onClick={onPrev} aria-label="Previous">←</button>
            <button className="lb-nav next" onClick={onNext} aria-label="Next">→</button>
          </div>
          {/* Info — no CTA buttons */}
          <div className="lb-info">
            <button className="lb-close" onClick={onClose} aria-label="Close">✕</button>
            {/* Logo */}
            <div style={{display:'flex',alignItems:'center',gap:'0.6rem',marginBottom:'2rem'}}>
              <AurumLogo size={28}/>
              <span style={{fontFamily:'var(--font-display)',fontSize:'1rem',fontWeight:300,color:'rgba(201,168,76,0.7)',letterSpacing:'0.12em',textTransform:'uppercase'}}>Aurum</span>
            </div>
            <span className="lb-tag">{item.tag}</span>
            <h2 className="lb-title">{item.label}</h2>
            <div className="lb-divider"/>
            <p style={{fontFamily:'var(--font-display)',fontSize:'1rem',fontWeight:300,color:'rgba(201,168,76,0.7)',fontStyle:'italic',marginBottom:'1rem'}}>
              {item.detail.subtitle}
            </p>
            <p className="lb-body">{item.detail.body}</p>
            <div className="lb-meta">
              {item.detail.meta.map((m)=>(
                <div key={m.label} className="lb-meta-row">
                  <span className="lb-meta-label">{m.label}</span>
                  <span className="lb-meta-value">{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Gallery Card ──────────────────────────────────────────────────────────
function GalleryCard({ item, height, delay, gridStyle={}, onClick }) {
  const [hovered, setHovered] = useState(false)
  const { Visual, label, tag } = item
  return (
    <div
      className="g-card gallery-item reveal"
      style={{ height, transitionDelay:delay, background:'#1a1108', position:'relative', overflow:'hidden', cursor:'pointer', ...gridStyle }}
      onMouseEnter={()=>setHovered(true)}
      onMouseLeave={()=>setHovered(false)}
      onClick={onClick}
      role="button" tabIndex={0}
      onKeyDown={(e)=>e.key==='Enter'&&onClick()}
      aria-label={`View ${label}`}
    >
      <div style={{ position:'absolute', inset:0, transform:hovered?'scale(1.04)':'scale(1)', transition:'transform 0.7s cubic-bezier(0.25,0.46,0.45,0.94)' }}>
        <Visual />
      </div>
      <div style={{ position:'absolute', inset:0, background:hovered?'linear-gradient(to top,rgba(10,6,2,0.85) 0%,rgba(10,6,2,0.3) 45%,transparent 70%)':'linear-gradient(to top,rgba(10,6,2,0.7) 0%,rgba(10,6,2,0.1) 40%,transparent 65%)', transition:'background 0.5s ease' }}/>
      {/* Gold top edge */}
      <div style={{ position:'absolute', top:0, left:0, right:0, height:'2px', background:'#c9a84c', opacity:hovered?0.6:0, transition:'opacity 0.4s ease' }}/>
      {/* Tag */}
      <div style={{ position:'absolute', top:0, left:0, right:0, padding:'1.25rem 1.5rem', transform:hovered?'translateY(0)':'translateY(-100%)', opacity:hovered?1:0, transition:'transform 0.45s cubic-bezier(0.25,0.46,0.45,0.94),opacity 0.45s ease' }}>
        <span style={{ fontFamily:'var(--font-body)',fontSize:'9px',letterSpacing:'0.35em',textTransform:'uppercase',color:'#c9a84c',background:'rgba(15,10,6,0.6)',padding:'4px 10px' }}>{tag}</span>
      </div>
      {/* Label */}
      <div style={{ position:'absolute', bottom:0, left:0, right:0, padding:'1.5rem' }}>
        <div style={{ height:'1px', background:'#c9a84c', width:hovered?'2.5rem':'1rem', marginBottom:'0.65rem', transition:'width 0.4s ease', opacity:0.6 }}/>
        <p style={{ fontFamily:'var(--font-display)',fontSize:'1.05rem',fontWeight:300,color:'#faf8f3',transform:hovered?'translateY(0)':'translateY(4px)',opacity:hovered?1:0.75,transition:'transform 0.4s ease,opacity 0.4s ease',letterSpacing:'-0.01em' }}>{label}</p>
        <div style={{ marginTop:'0.5rem',opacity:hovered?1:0,transform:hovered?'translateX(0)':'translateX(-6px)',transition:'opacity 0.35s ease 0.1s,transform 0.35s ease 0.1s',display:'flex',alignItems:'center',gap:'6px' }}>
          <span style={{ color:'#c9a84c',fontSize:'10px',letterSpacing:'0.2em' }}>VIEW</span>
          <span style={{ color:'#c9a84c',fontSize:'12px' }}>→</span>
        </div>
      </div>
    </div>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────
export default function Gallery() {
  const sectionRef = useRef(null)
  const [activeIdx, setActiveIdx] = useState(null)

  const openItem  = (idx) => { setActiveIdx(idx); document.body.style.overflow='hidden' }
  const closeItem = ()    => { setActiveIdx(null); document.body.style.overflow='' }
  const prevItem  = ()    => setActiveIdx((i)=>(i-1+items.length)%items.length)
  const nextItem  = ()    => setActiveIdx((i)=>(i+1)%items.length)

  useEffect(() => {
    if (!document.getElementById('aurum-gallery-styles')) {
      const s = document.createElement('style')
      s.id = 'aurum-gallery-styles'
      s.textContent = STYLES
      document.head.appendChild(s)
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('visible', e.isIntersecting)),
      { threshold:0.08 }
    )
    sectionRef.current?.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Lightbox item={activeIdx!==null?items[activeIdx]:null} onClose={closeItem} onPrev={prevItem} onNext={nextItem}/>

      <section id="gallery" ref={sectionRef} style={{ background:'#0f0a06', padding:'9rem 1.5rem' }}>
        <div style={{ maxWidth:'80rem', margin:'0 auto' }}>

          {/* Header */}
          <div className="reveal" style={{ marginBottom:'4rem' }}>
            <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'flex-end', gap:'2rem' }}>
              <div>
                <p style={{ fontFamily:'var(--font-body)',fontSize:'10px',letterSpacing:'0.5em',textTransform:'uppercase',color:'#c9a84c',marginBottom:'1.25rem' }}>Gallery</p>
                <h2 style={{ fontFamily:'var(--font-display)',fontWeight:300,fontSize:'clamp(2.5rem,5vw,4.5rem)',letterSpacing:'-0.02em',color:'#faf8f3',margin:0 }}>
                  The world<em style={{color:'#c9a84c'}}> of Aurum</em>
                </h2>
              </div>
              <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem',maxWidth:'20rem' }}>
                <p style={{ fontFamily:'var(--font-body)',fontSize:'0.875rem',fontWeight:300,color:'rgba(250,248,243,0.4)',lineHeight:'1.8',margin:0 }}>
                  A visual journal of craft, origin, and the quiet moments that define us.
                </p>
                <div style={{ display:'flex',gap:'6px',flexWrap:'wrap' }}>
                  {['Craft','Origin','Interior','Events','Kitchen','Ambience'].map((tag)=>(
                    <span key={tag} style={{ fontFamily:'var(--font-body)',fontSize:'8px',letterSpacing:'0.3em',textTransform:'uppercase',color:'rgba(201,168,76,0.45)',border:'1px solid rgba(201,168,76,0.15)',padding:'3px 8px' }}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Grid ──
            Layout (3 cols):
            Row 1+2 col1: Pour (tall, gridRow span 2)
            Row 1     col2: Ethiopia
            Row 1+2 col3: Pastry (tall, gridRow span 2)
            Row 2     col2: Space
            Row 3     col2: Cupping  ← explicit placement col2
            Row 4     col1-3: Morning Light (full width)
          */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gridAutoRows:'auto', gap:'12px' }}>

            {/* Pour — col1, rows 1-2 */}
            <GalleryCard item={items[0]} height="500px" delay="0s"
              gridStyle={{ gridColumn:'1', gridRow:'1 / span 2' }}
              onClick={()=>openItem(0)}/>

            {/* Ethiopia — col2, row1 */}
            <GalleryCard item={items[1]} height="242px" delay="0.08s"
              gridStyle={{ gridColumn:'2', gridRow:'1' }}
              onClick={()=>openItem(1)}/>

            {/* Pastry — col3, rows 1-2 */}
            <GalleryCard item={items[2]} height="500px" delay="0.12s"
              gridStyle={{ gridColumn:'3', gridRow:'1 / span 2' }}
              onClick={()=>openItem(2)}/>

            {/* Space — col2, row2 */}
            <GalleryCard item={items[3]} height="242px" delay="0.18s"
              gridStyle={{ gridColumn:'2', gridRow:'2' }}
              onClick={()=>openItem(3)}/>

            {/* Cupping — col2, row3 (explicit so no gap) */}
            <GalleryCard item={items[4]} height="242px" delay="0.24s"
              gridStyle={{ gridColumn:'2', gridRow:'3' }}
              onClick={()=>openItem(4)}/>

            {/* Morning Light — full width row4 */}
            <div
              className="gallery-item reveal"
              style={{ gridColumn:'1 / -1', gridRow:'4', height:'220px', transitionDelay:'0.3s', background:'#130d07', position:'relative', overflow:'hidden', cursor:'pointer' }}
              onClick={()=>openItem(5)}
              role="button" tabIndex={0}
              onKeyDown={(e)=>e.key==='Enter'&&openItem(5)}
              aria-label="View Morning Light"
            >
              <div style={{position:'absolute',inset:0}}><MorningVisual/></div>
              <div style={{position:'absolute',inset:0,background:'linear-gradient(to right,rgba(10,6,2,0.6) 0%,transparent 40%,rgba(10,6,2,0.3) 100%)'}}/>
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:'0.5rem'}}>
                <div style={{width:'2rem',height:'1px',background:'#c9a84c',opacity:0.4,marginBottom:'0.5rem'}}/>
                <p style={{fontFamily:'var(--font-display)',fontStyle:'italic',fontWeight:300,fontSize:'clamp(1.1rem,2.5vw,1.7rem)',color:'#c9a84c',letterSpacing:'0.01em',textAlign:'center',margin:0}}>
                  "A moment suspended in amber"
                </p>
                <p style={{fontFamily:'var(--font-body)',fontSize:'9px',letterSpacing:'0.4em',textTransform:'uppercase',color:'rgba(250,248,243,0.35)',marginTop:'0.25rem'}}>
                  — Condé Nast Traveller, 2024
                </p>
                <div style={{width:'2rem',height:'1px',background:'#c9a84c',opacity:0.4,marginTop:'0.5rem'}}/>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  )
}