// Mockup helper: builds one list of shops from the site's real data files.
(function(){
  const raw = (window.DISPENSARIES||[]).filter(d=>!d.excluded);
  const Links = window.ShopSales;
  const months = [...new Set(newSalesData2026.map(r=>r.month))].sort();
  const latest = months[months.length-1], prev = months[months.length-2];
  const series = {};
  newSalesData2026.forEach(r=>{
    const id = Links && Links.idFor(r.dba); if(!id) return;
    const e = series[id] = series[id] || {}; e[r.month]=(e[r.month]||0)+r.total;
  });
  const has = (d,kw)=>d.tags.join(' ').toLowerCase().includes(kw);
  const LEGACY={'custom_1772668487748':'/astro-buds.html','sp2':'/mango-cannabis.html','sp6':'/old-gods.html'};
  const slug=s=>String(s).toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  const site='https://greenborder.org';
  const shops = raw.map(d=>{
    const s = series[d.id]||{};
    const oct = s[latest]||0, sep = s[prev]||0;
    return Object.assign({},d,{
      oct, mom: sep>0 && oct>0 ? (oct/sep-1)*100 : null,
      spark: months.map(m=>s[m]||0),
      lounge: d.hasConsumption || has(d,'consumption lounge') && !has(d,'coming soon'),
      drive: has(d,'drive-thru')||has(d,'curbside'), deals: has(d,'deals')||has(d,'value'),
      open24: has(d,'24 hours'), medical: has(d,'medical'), boutique: has(d,'boutique'),
      profile: site+(LEGACY[d.id]||`/dispensaries/${slug(d.name)}-${slug(d.city)}.html`),
      claim: `${site}/partner.html?claim=${encodeURIComponent(d.id)}&name=${encodeURIComponent(d.name)}#claim-form`,
      sales: Links && Links.hasSales(d.id) ? site+Links.salesUrl(d.id) : null,
      map: 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.name+' '+d.address+' '+d.city+' NM'),
      loc: (window.SHOP_LOCATIONS||{})[d.id]
    });
  });
  const ranked = shops.filter(s=>s.oct>0).sort((a,b)=>b.oct-a.oct);
  ranked.forEach((s,i)=>s.salesRank=i+1);
  const fmt = v=> v>=1e6 ? '$'+(v/1e6).toFixed(2)+'M' : '$'+Math.round(v/1e3)+'K';
  const spark=(vals,w=64,h=18)=>{const p=vals.map((v,i)=>[v,i]).filter(x=>x[0]>0);if(p.length<3)return'';
    const mx=Math.max(...vals),mn=Math.min(...p.map(x=>x[0])),sp=(mx-mn)||1,n=vals.length;
    const X=i=>2+i*(w-4)/(n-1),Y=v=>2+(1-(v-mn)/sp)*(h-4);
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${p.map(([v,i],k)=>(k?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(' ')}" fill="none" stroke="#476d03" stroke-width="1.7" stroke-linecap="round"/></svg>`};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mo=new Date(latest+'-15').toLocaleString('en-US',{month:'short'});
  const TOWNS=[
    {city:'Sunland Park',drive:'~15 min',side:'West El Paso'},
    {city:'Chaparral',drive:'~30 min',side:'Northeast El Paso'},
    {city:'Anthony',drive:'~25 min',side:'Upper Valley · I-10'},
    {city:'Santa Teresa',drive:'~20 min',side:'Upper Valley'}];
  const salesTxt=s=> s.oct>0 ? `<a class="money" href="${s.sales}" title="Reported ${mo} sales">${mo} ${fmt(s.oct)}${s.mom==null?'':` <span class="${s.mom>=0?'up':'down'}">${s.mom>=0?'▲':'▼'}${Math.abs(s.mom).toFixed(0)}%</span>`}</a>` : '<span class="muted">No state sales yet</span>';
  const stars=s=> s.rating&&s.reviewCount ? `<span class="stars">★ ${s.rating.toFixed(1)} <small>(${s.reviewCount.toLocaleString()})</small></span>`:'';
  const traits=s=>[s.lounge&&'Lounge',s.drive&&'Drive-thru',s.open24&&'Open 24h',s.deals&&'Deals',s.medical&&'Medical',s.boutique&&'Boutique'].filter(Boolean);
  window.GB = {shops, ranked, fmt, spark, esc, mo, TOWNS, salesTxt, stars, traits, sponsors: window.TGB_SPONSORS||[]};
})();
