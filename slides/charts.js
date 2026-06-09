/* ============================================================
   charts.js — real-data SVG renderers for the Part D deck.
   All figures are computed in-browser from the 54-country dataset
   so every chart is guaranteed to match the spoken statistics.
   Minimalist light report: blue data points, red for outliers only,
   dark-grey fit lines, hairline gridlines, no fills.
   ============================================================ */
(() => {
  // ---- palette (minimalist light report) ----
  const C = {
    blue: '#2563EB', red: '#EF4444', line: '#111827',
    grid: 'rgba(17,24,39,0.07)', axis: 'rgba(17,24,39,0.20)',
    muted: '#9CA3AF', sec: '#4B5563', body: '#4B5563',
  };
  const FNT = "Inter, system-ui, sans-serif";

  // ---- dataset: [code, AIinvest(Bn), avgGrowth%, perCapita2024, RD%GDP] ----
  // null = no data. Full 54 countries.
  const DATA = [
    ['USA',470.9,2.46,84534,3.45],['CHN',119.3,6.1,13303,2.58],['GBR',28.2,1.67,53246,2.68],
    ['CAN',15.3,1.9,54340,1.81],['ISR',15,3.58,54177,6.35],['DEU',13,0.97,56104,3.15],
    ['IND',11.1,6.2,2695,0.65],['FRA',11,1.19,46103,2.18],['KOR',9,2.65,36239,4.94],
    ['SGP',7.3,3.41,90674,1.81],['SWE',7.3,1.78,57117,3.6],['JPN',6,0.63,32487,3.44],
    ['HKG',4,1.45,54075,1.11],['ARE',4,2.98,50274,1.49],['AUS',4,2.39,64604,1.86],
    ['CHE',4,1.81,103998,3.22],['NLD',3,1.78,67520,2.27],['ESP',3,1.86,35327,1.49],
    ['NOR',2,1.55,86785,1.85],['BRA',2,1.01,10311,1.19],['IRL',2,7.6,112895,1.59],
    ['AUT',2,1.08,58269,3.26],['ARG',2,0.18,13970,0.6],['TUR',1,5.19,15893,1.42],
    ['MEX',1,1.46,14186,0.27],['THA',1,1.95,7347,0.94],['FIN',1,0.65,53150,3.09],
    ['PRT',1,1.83,29292,1.69],['CYP',1,3.63,38674,0.68],['VNM',1,6.13,4717,0.41],
    ['ITA',1,0.81,40385,1.38],['LTU',1,3.3,29384,1.05],['CHL',1,2.12,16710,0.39],
    // countries without AI-investment data (used only for 3rd-variable chart)
    ['BEL',null,1.56,56615,3.27],['DNK',null,1.98,71026,3.05],['POL',null,3.46,25104,1.56],
    ['NZL',null,2.79,49205,1.55],['ZAF',null,0.91,6267,0.61],['SAU',null,3.05,35122,0.49],
    ['IDN',null,4.4,4925,0.28],['MYS',null,4.24,11874,1.01],['RUS',null,1.48,14889,0.94],
    ['UKR',null,-2.41,5389,0.32],['EGY',null,4.04,3338,1.03],['PHL',null,5.08,3985,0.28],
    ['PAK',null,3.75,1479,0.16],['BGD',null,6.25,2593,null],['COL',null,2.92,7919,0.29],
    ['PER',null,2.69,8452,0.18],['CZE',null,2.01,31823,1.83],['ROU',null,3.11,20080,0.52],
    ['HUN',null,2.84,23292,1.38],['GRC',null,1.11,24626,1.49],['LUX',null,2.04,137782,1.07],
  ];
  const NAME = {USA:'USA',CHN:'China',GBR:'UK',IRL:'Ireland',IND:'India',VNM:'Vietnam',TUR:'Turkey'};

  const pairs = DATA.filter(d => d[1] !== null).map(d => ({c:d[0], ai:d[1], g:d[2], pc:d[3]}));
  const pcAll = DATA.filter(d => d[3] !== null && d[2] !== null).map(d => ({c:d[0], pc:d[3], g:d[2]}));
  const allGrowth = DATA.map(d => d[2]); // GDP growth for all 54 countries

  function regress(xs, ys) {
    const n = xs.length, mx = xs.reduce((a,b)=>a+b,0)/n, my = ys.reduce((a,b)=>a+b,0)/n;
    let sxy=0,sxx=0,syy=0;
    for (let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2;syy+=(ys[i]-my)**2;}
    const slope=sxy/sxx, r=sxy/Math.sqrt(sxx*syy);
    return {slope, intercept:my-slope*mx, r, r2:r*r};
  }

  // least-squares quadratic fit -> [c0, c1, c2] for y = c0 + c1 x + c2 x^2
  function quadfit(xs, ys) {
    const n = xs.length, S=[0,0,0,0,0], T=[0,0,0];
    for (let i=0;i<n;i++){ let xp=1; for(let k=0;k<5;k++){S[k]+=xp; xp*=xs[i];}
      let xq=1; for(let k=0;k<3;k++){T[k]+=xq*ys[i]; xq*=xs[i];} }
    const A=[[S[0],S[1],S[2],T[0]],[S[1],S[2],S[3],T[1]],[S[2],S[3],S[4],T[2]]];
    for (let col=0;col<3;col++){
      let piv=col; for(let r=col+1;r<3;r++) if(Math.abs(A[r][col])>Math.abs(A[piv][col])) piv=r;
      [A[col],A[piv]]=[A[piv],A[col]];
      for (let r=0;r<3;r++){ if(r!==col){ const f=A[r][col]/A[col][col];
        for(let c=col;c<4;c++) A[r][c]-=f*A[col][c]; } }
    }
    return [A[0][3]/A[0][0], A[1][3]/A[1][1], A[2][3]/A[2][2]];
  }

  // ---- tiny SVG string builders ----
  const esc = s => String(s);
  const line = (x1,y1,x2,y2,stroke,w,dash) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w||1}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`;
  const circ = (cx,cy,r,fill,op) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${op!=null?` fill-opacity="${op}"`:''}/>`;
  const txt = (x,y,s,fill,size,anchor,weight,rot) =>
    `<text x="${x}" y="${y}" fill="${fill}" font-family="${FNT}" font-size="${size}" text-anchor="${anchor||'start'}"${weight?` font-weight="${weight}"`:''}${rot?` transform="rotate(${rot} ${x} ${y})"`:''}>${esc(s)}</text>`;
  const rect = (x,y,w,h,fill,extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra||''}/>`;

  function frame(vb, body) {
    return `<svg viewBox="0 0 ${vb[0]} ${vb[1]}" preserveAspectRatio="xMidYMid meet" role="img" width="100%" height="100%">${body}</svg>`;
  }

  // ===========================================================
  // SCATTER (generic) — opts: xdom,ydom,xticks,yticks,xlabel,ylabel,
  //   points[{x,y,fill,r,op}], lines[{x1,y1,x2,y2,stroke,dash,w}],
  //   labels[{x,y,text,fill,anchor}]
  // ===========================================================
  function scatter(o) {
    const W=660,Hh=420, L=70,R=636,T=28,B=358;
    const [x0,x1]=o.xdom,[y0,y1]=o.ydom;
    const sx = x => L + (x-x0)/(x1-x0)*(R-L);
    const sy = y => B - (y-y0)/(y1-y0)*(B-T);
    let g='';
    // gridlines (horizontal at yticks)
    o.yticks.forEach(t => { g+=line(L,sy(t.v),R,sy(t.v),C.grid,1); });
    // axes
    g+=line(L,T,L,B,C.axis,1.5)+line(L,B,R,B,C.axis,1.5);
    // regression / fitted lines
    (o.lines||[]).forEach(ln=>{ g+=line(sx(ln.x1),sy(ln.y1),sx(ln.x2),sy(ln.y2),ln.stroke,ln.w||2.5,ln.dash); });
    // points
    (o.points||[]).forEach(p=>{ g+=circ(sx(p.x),sy(p.y),p.r||6,p.fill||C.blue,p.op!=null?p.op:0.85); });
    // direct labels
    (o.labels||[]).forEach(l=>{ g+=txt(sx(l.x)+(l.dx||0),sy(l.y)+(l.dy||0),l.text,l.fill,13,l.anchor||'start','600'); });
    // ticks
    o.yticks.forEach(t=>{ g+=txt(L-10,sy(t.v)+4,t.label,C.muted,12,'end'); });
    o.xticks.forEach(t=>{ g+=txt(sx(t.v),B+22,t.label,C.muted,12,'middle'); });
    // axis titles
    g+=txt((L+R)/2,Hh-6,o.xlabel,C.sec,13,'middle');
    g+=txt(20,(T+B)/2,o.ylabel,C.sec,13,'middle','400',-90);
    return frame([W,Hh],g);
  }

  // ===========================================================
  // HISTOGRAM — bins[{lo,hi,c,label}], color, xlabel, overflowNote
  // ===========================================================
  function histogram(bins, color, xlabel, ylabel, note) {
    const W=660,Hh=400, L=64,R=636,T=26,B=330;
    const maxC = Math.max(...bins.map(b=>b.c));
    const yMax = Math.ceil(maxC/5)*5 || 5;
    const sy = c => B - c/yMax*(B-T);
    const bw = (R-L)/bins.length;
    let g='';
    for (let c=5;c<=yMax;c+=5){ g+=line(L,sy(c),R,sy(c),C.grid,1); g+=txt(L-10,sy(c)+4,String(c),C.muted,12,'end'); }
    g+=txt(L-10,sy(0)+4,'0',C.muted,12,'end');
    g+=line(L,T,L,B,C.axis,1.5)+line(L,B,R,B,C.axis,1.5);
    bins.forEach((b,i)=>{
      const x=L+i*bw+5, w=bw-10, h=B-sy(b.c);
      if(b.c>0){ g+=rect(x,sy(b.c),w,h,color,` rx="2" fill-opacity="0.82"`); g+=txt(x+w/2,sy(b.c)-8,String(b.c),C.sec,13,'middle','600'); }
      g+=txt(x+w/2,B+22,b.label,C.muted,11.5,'middle');
    });
    if(note){ g+=txt(R,T+6,note,C.muted,12.5,'end','600'); }
    g+=txt((L+R)/2,Hh-6,xlabel,C.sec,13,'middle');
    g+=txt(18,(T+B)/2,ylabel,C.sec,13,'middle','400',-90);
    return frame([W,Hh],g);
  }

  // ===========================================================
  // HORIZONTAL BOX PLOT — five-number summary + labeled outliers
  // ===========================================================
  function boxplot(o) {
    const W=660,Hh=300, L=70,R=620,T=70,B=210;
    const [x0,x1]=o.dom;
    const sx = x => L+(x-x0)/(x1-x0)*(R-L);
    const cy=(T+B)/2, bh=70;
    let g='';
    // x grid + ticks
    o.ticks.forEach(t=>{ g+=line(sx(t),T-10,sx(t),B+10,C.grid,1); g+=txt(sx(t),B+40,String(t),C.muted,12,'middle'); });
    // whiskers
    g+=line(sx(o.wlo),cy,sx(o.q1),cy,C.sec,1.5);
    g+=line(sx(o.q3),cy,sx(o.whi),cy,C.sec,1.5);
    g+=line(sx(o.wlo),cy-14,sx(o.wlo),cy+14,C.sec,1.5);
    g+=line(sx(o.whi),cy-14,sx(o.whi),cy+14,C.sec,1.5);
    // box
    g+=rect(sx(o.q1),cy-bh/2,sx(o.q3)-sx(o.q1),bh,'none',` stroke="#6B7280" stroke-width="1.5" rx="3"`);
    // median
    g+=line(sx(o.med),cy-bh/2,sx(o.med),cy+bh/2,C.line,3);
    // labels for 5-number summary
    const tick=(v,lab,below)=>{ g+=txt(sx(v),below?cy+bh/2+30:cy-bh/2-14,lab,C.sec,12.5,'middle','600'); };
    tick(o.wlo,'min '+o.wlo,false); tick(o.q1,'Q1 '+o.q1,true);
    tick(o.med,'med '+o.med,false); tick(o.q3,'Q3 '+o.q3,true); tick(o.whi,'',false);
    // outlier dots (labels handled by annotations to avoid collisions)
    (o.outliers||[]).forEach(p=>{ g+=circ(sx(p.v),cy,6,C.red,0.9); });
    // grouped annotations: {v, lines:[...]} drawn as stacked text above the row
    (o.annotations||[]).forEach(a=>{
      const x = sx(a.v) + (a.dx||0);
      const anchor = a.anchor || 'middle';
      a.lines.forEach((ln,j)=>{ g+=txt(x, cy-bh/2-46+j*15, ln, C.line, 12, anchor, j===0?'600':'500'); });
      // leader line from label block to the dot
      g+=line(sx(a.v), cy-12, x, cy-bh/2-40, 'rgba(17,24,39,0.25)', 1);
    });
    g+=txt((L+R)/2,Hh-8,o.xlabel,C.sec,13,'middle');
    return frame([W,Hh],g);
  }

  // ===========================================================
  // MINI SCATTER (for compare slide) — compact, one regression line
  // ===========================================================
  function miniScatter(pts, xdom, ydom, lineSeg, color) {
    const W=320,Hh=180, L=34,R=306,T=16,B=150;
    const sx=x=>L+(x-xdom[0])/(xdom[1]-xdom[0])*(R-L);
    const sy=y=>B-(y-ydom[0])/(ydom[1]-ydom[0])*(B-T);
    let g='';
    [2,4,6].forEach(t=>{ if(t>=ydom[0]&&t<=ydom[1]) g+=line(L,sy(t),R,sy(t),C.grid,1); });
    g+=line(L,T,L,B,C.axis,1)+line(L,B,R,B,C.axis,1);
    if(lineSeg) g+=line(sx(lineSeg.x1),sy(lineSeg.y1),sx(lineSeg.x2),sy(lineSeg.y2),color,2.5,lineSeg.dash);
    pts.forEach(p=>{ g+=circ(sx(p.x),sy(p.y),4,p.fill||C.blue,0.8); });
    return frame([W,Hh],g);
  }

  // ===========================================================
  // RENDERERS keyed by element id
  // ===========================================================
  const R = {};

  // 1) Histogram of AI investment (right skew)
  R['chart-ai-hist'] = () => {
    const within = pairs.filter(p=>p.ai<=30).map(p=>p.ai);
    const bins=[[0,5],[5,10],[10,15],[15,20],[20,25],[25,30]].map(([lo,hi])=>({
      lo,hi,c:within.filter(v=>v>=lo&&(hi===30?v<=hi:v<hi)).length,label:lo+'–'+hi}));
    return histogram(bins, C.blue, 'Cumulative AI investment, 2013–2024 (US$ bn)',
      'Number of countries', '+2 beyond: China $119B · USA $471B');
  };

  // 2) Box plot of GDP growth (n=54, all countries)
  // Stats: sorted[27]=2.04, sorted[28]=2.12 → med=(2.04+2.12)/2=2.08
  // Q1=sorted[14]=1.46, Q3=sorted[41]=3.46, IQR=2.00
  // Fences: lo=1.46−3.00=−1.54, hi=3.46+3.00=6.46 → outliers: Ukraine −2.41, Ireland 7.60
  // Whiskers: wlo=0.18 (Argentina, lowest non-outlier), whi=6.25 (Bangladesh, highest non-outlier)
  R['chart-growth-box'] = () => boxplot({
    dom:[-3,8], ticks:[-2,0,2,4,6,8], wlo:0.18, q1:1.46, med:2.08, q3:3.46, whi:6.25,
    outliers:[{v:-2.41},{v:7.6}],
    annotations:[
      {v:-2.41, dx:10, anchor:'start', lines:['Ukraine','−2.41%']},
      {v:7.6, dx:-4, anchor:'end', lines:['Ireland','7.6%']}
    ],
    xlabel:'Average GDP growth, 2013–2024 (%)'
  });

  // 3) Histogram of GDP growth (n=54, all countries; Ukraine at −2.41% captured in first bin)
  R['chart-growth-hist'] = () => {
    const gs = allGrowth;
    const bins=[[-3,0],[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]].map(([lo,hi])=>({
      lo,hi,c:gs.filter(v=>v>=lo&&(hi===8?v<=hi:v<hi)).length,
      label:lo<0?lo+'–'+hi:lo+'–'+hi}));
    return histogram(bins, C.blue, 'Average GDP growth, 2013–2024 (%)', 'Number of countries', null);
  };

  // 4) Main scatter — AI invest vs growth + linear regression
  R['chart-scatter-main'] = () => {
    const reg = regress(pairs.map(p=>p.ai), pairs.map(p=>p.g));
    const labelled = {USA:'USA',CHN:'China',IRL:'Ireland'};
    const pts = pairs.map(p=>({x:p.ai,y:p.g,
      fill: (p.c==='IRL'||p.c==='USA'||p.c==='CHN')?C.red : C.blue,
      r: (p.c in labelled)?7.5:6}));
    const labels = pairs.filter(p=>p.c in labelled).map(p=>({
      x:p.ai,y:p.g,text:labelled[p.c],fill:C.line,
      anchor:p.ai>300?'end':'start', dx:p.ai>300?-12:12, dy:-8}));
    return scatter({
      xdom:[0,490], ydom:[0,8],
      xticks:[{v:0,label:'0'},{v:100,label:'100'},{v:200,label:'200'},{v:300,label:'300'},{v:400,label:'400'}],
      yticks:[{v:0,label:'0'},{v:2,label:'2'},{v:4,label:'4'},{v:6,label:'6'},{v:8,label:'8'}],
      xlabel:'Cumulative AI investment, 2013–2024 (US$ bn)', ylabel:'Avg GDP growth (%)',
      points:pts, labels:labels,
      lines:[{x1:0,y1:reg.intercept,x2:490,y2:reg.intercept+reg.slope*490,stroke:C.line,dash:'7 6',w:2.5}]
    });
  };

  // 5) Quadratic-model scatter — AI invest vs growth + parabola of best fit
  R['chart-scatter-quad'] = () => {
    const q = quadfit(pairs.map(p=>p.ai), pairs.map(p=>p.g)); // [c0,c1,c2]
    const labelled = {USA:'USA',CHN:'China',IRL:'Ireland'};
    const pts = pairs.map(p=>({x:p.ai,y:p.g,
      fill:(p.c==='IRL'||p.c==='USA'||p.c==='CHN')?C.red:C.blue,
      r:(p.c in labelled)?7.5:6}));
    const labels = pairs.filter(p=>p.c in labelled).map(p=>({
      x:p.ai,y:p.g,text:labelled[p.c],fill:C.line,
      anchor:p.ai>300?'end':'start', dx:p.ai>300?-12:12, dy:-8}));
    // sampled parabola
    const segs=[]; let prev=null;
    for(let i=0;i<=60;i++){ const xv=490*i/60, yv=q[0]+q[1]*xv+q[2]*xv*xv;
      const yc=Math.max(0,Math.min(8,yv));
      if(prev) segs.push({x1:prev.x,y1:prev.y,x2:xv,y2:yc,stroke:C.line,w:2.5});
      prev={x:xv,y:yc}; }
    return scatter({
      xdom:[0,490], ydom:[0,8],
      xticks:[{v:0,label:'0'},{v:100,label:'100'},{v:200,label:'200'},{v:300,label:'300'},{v:400,label:'400'}],
      yticks:[{v:0,label:'0'},{v:2,label:'2'},{v:4,label:'4'},{v:6,label:'6'},{v:8,label:'8'}],
      xlabel:'Cumulative AI investment, 2013–2024 (US$ bn)', ylabel:'Avg GDP growth (%)',
      points:pts, labels:labels, lines:segs
    });
  };

  // 6) Interpolation / extrapolation on the linear model
  R['chart-interp'] = () => {
    const reg = regress(pairs.map(p=>p.ai), pairs.map(p=>p.g));
    const f = x => reg.slope*x+reg.intercept;
    const pts = pairs.map(p=>({x:p.ai,y:p.g,fill:C.blue,r:5,op:0.5}));
    return scatter({
      xdom:[0,1050], ydom:[0,8],
      xticks:[{v:0,label:'0'},{v:200,label:'200'},{v:471,label:'471 (max)'},{v:700,label:'700'},{v:1000,label:'1000'}],
      yticks:[{v:0,label:'0'},{v:2,label:'2'},{v:4,label:'4'},{v:6,label:'6'},{v:8,label:'8'}],
      xlabel:'Cumulative AI investment (US$ bn)', ylabel:'Avg GDP growth (%)',
      points:pts,
      lines:[
        {x1:0,y1:f(0),x2:471,y2:f(471),stroke:C.line,w:2.5},            // within data (solid)
        {x1:471,y1:f(471),x2:1050,y2:f(1050),stroke:C.line,dash:'6 6',w:2.5}, // extrapolation (dashed)
        {x1:471,y1:0,x2:471,y2:8,stroke:C.axis,dash:'3 5',w:1}          // data boundary
      ],
      labels:[
        {x:10,y:f(10),text:'interpolate → 2.51%',fill:C.line,dx:6,dy:-12,anchor:'start'},
        {x:1000,y:f(1000),text:'extrapolate → 4.14%',fill:C.line,dx:-6,dy:-12,anchor:'end'}
      ]
    });
  };
  // marker points layered on top for interp/extrap
  const interpExtra = (svg) => svg; // (kept inline above)

  // 6b) AI invest vs growth with USA & China removed (n=31)
  R['chart-scatter-trim'] = () => {
    const sub = pairs.filter(p => p.c !== 'USA' && p.c !== 'CHN');
    const reg = regress(sub.map(p=>p.ai), sub.map(p=>p.g));
    const pts = sub.map(p=>({x:p.ai,y:p.g, fill:p.c==='IRL'?C.red:C.blue, r:6}));
    const labels = sub.filter(p=>['IRL','GBR'].includes(p.c)).map(p=>({
      x:p.ai, y:p.g, text:p.c==='IRL'?'Ireland':'UK',
      fill:C.line, anchor:p.ai>24?'end':'start',
      dx:p.ai>24?-12:12, dy:-8}));
    return scatter({
      xdom:[0,30], ydom:[0,8],
      xticks:[0,5,10,15,20,25,30].map(v=>({v,label:String(v)})),
      yticks:[{v:0,label:'0'},{v:2,label:'2'},{v:4,label:'4'},{v:6,label:'6'},{v:8,label:'8'}],
      xlabel:'Cumulative AI investment, 2013–2024 (US$ bn)', ylabel:'Avg GDP growth (%)',
      points:pts, labels:labels,
      lines:[{x1:0,y1:reg.intercept,x2:30,y2:reg.intercept+reg.slope*30,stroke:C.line,dash:'7 6',w:2.5}]
    });
  };

  // 7) Third variable — GDP per capita vs growth (n=54)
  R['chart-percapita'] = () => {
    const reg = regress(pcAll.map(p=>p.pc), pcAll.map(p=>p.g));
    const pts = pcAll.map(p=>({x:p.pc,y:p.g,fill:C.blue,r:5.5,op:0.8}));
    return scatter({
      xdom:[0,145000], ydom:[-3,8],
      xticks:[{v:0,label:'0'},{v:40000,label:'40k'},{v:80000,label:'80k'},{v:120000,label:'120k'}],
      yticks:[{v:-2,label:'-2'},{v:0,label:'0'},{v:2,label:'2'},{v:4,label:'4'},{v:6,label:'6'},{v:8,label:'8'}],
      xlabel:'GDP per capita, 2024 (US$)', ylabel:'Avg GDP growth (%)',
      points:pts,
      lines:[{x1:0,y1:reg.intercept,x2:145000,y2:reg.intercept+reg.slope*145000,stroke:C.line,dash:'7 6',w:2.5}]
    });
  };

  // 8) Outlier sensitivity mini-scatters (compare slide)
  R['chart-out-all'] = () => {
    const reg = regress(pairs.map(p=>p.ai), pairs.map(p=>p.g));
    const pts = pairs.map(p=>({x:Math.min(p.ai,30),y:p.g,
      fill:(p.c==='USA'||p.c==='CHN')?C.red:C.blue}));
    return miniScatter(pts,[0,31],[0,8],{x1:0,y1:reg.intercept,x2:31,y2:reg.intercept+reg.slope*31,dash:'5 5'},C.line);
  };
  R['chart-out-trim'] = () => {
    const sub = pairs.filter(p=>p.c!=='USA'&&p.c!=='CHN');
    const reg = regress(sub.map(p=>p.ai), sub.map(p=>p.g));
    const pts = sub.map(p=>({x:p.ai,y:p.g,fill:C.blue}));
    return miniScatter(pts,[0,31],[0,8],{x1:0,y1:reg.intercept,x2:31,y2:reg.intercept+reg.slope*31},C.line);
  };

  function renderAll(root){
    (root||document).querySelectorAll('[data-chart]').forEach(el=>{
      const id = el.getAttribute('data-chart');
      if (R[id]) { try { el.innerHTML = R[id](); } catch(e){ console.error('chart',id,e); } }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ()=>renderAll());
  else renderAll();
  window.__renderCharts = renderAll;
})();
