import { useState, useEffect } from "react";

const API = "https://ecommerce-fullstack-xxso.onrender.com";

/* ─── DESIGN TOKENS ─────────────────────────────────────── */
const C = {
  hot: "#ff3cac", sun: "#ffb700", lime: "#00f593",
  sky: "#00c6fb", violet: "#784bff",
  dark: "#0a0a14", card: "#12121f", card2: "#1a1a2e",
  border: "#ffffff14", muted: "#8888aa", white: "#f0f0ff",
};
const G = {
  hot:     "linear-gradient(135deg,#ff3cac,#784bff)",
  sun:     "linear-gradient(135deg,#ffb700,#ff6a00)",
  lime:    "linear-gradient(135deg,#00f593,#00c6fb)",
  sky:     "linear-gradient(135deg,#00c6fb,#784bff)",
  rainbow: "linear-gradient(135deg,#ff3cac 0%,#784bff 33%,#00c6fb 66%,#00f593 100%)",
};
const CAT = { Electronics:"#00c6fb", Clothing:"#ff3cac", Books:"#ffb700", Food:"#00f593", Other:"#784bff" };
const PALETTE = [C.hot, C.sun, C.lime, C.sky, C.violet];

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body{background:#0a0a14;color:#f0f0ff;font-family:'DM Sans',sans-serif}
  ::-webkit-scrollbar{width:5px;height:5px}
  ::-webkit-scrollbar-track{background:#12121f}
  ::-webkit-scrollbar-thumb{background:#784bff;border-radius:99px}
  input,select,textarea{
    background:#1a1a2e;color:#f0f0ff;border:1.5px solid #ffffff14;
    border-radius:10px;padding:10px 14px;font-family:'DM Sans',sans-serif;
    font-size:14px;outline:none;width:100%;transition:border-color .2s,box-shadow .2s
  }
  input::placeholder,textarea::placeholder{color:#8888aa}
  input:focus,select:focus,textarea:focus{border-color:#784bff;box-shadow:0 0 0 3px #784bff33}
  select option{background:#1a1a2e}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes popIn{0%{opacity:0;transform:scale(.87)}60%{transform:scale(1.03)}100%{opacity:1;transform:scale(1)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
  @keyframes slideR{from{opacity:0;transform:translateX(32px)}to{opacity:1;transform:translateX(0)}}
  @keyframes glow{0%,100%{box-shadow:0 0 18px #784bff44}50%{box-shadow:0 0 36px #ff3cac88}}
  @keyframes gradMove{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
  @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  .lift{transition:transform .22s,box-shadow .22s}
  .lift:hover{transform:translateY(-4px) scale(1.01);box-shadow:0 16px 48px rgba(120,75,255,.32)!important}
  .bh{transition:transform .14s,filter .14s}
  .bh:hover{transform:translateY(-2px);filter:brightness(1.18)}
`;

/* ─── PRIMITIVES ─────────────────────────────────────────── */
function Stars({ rating = 0, size = 14 }) {
  return (
    <span style={{ fontSize: size, letterSpacing: 1 }}>
      {[1,2,3,4,5].map(n => (
        <span key={n} style={{ color: n <= Math.round(rating) ? C.sun : "#2a2a44" }}>★</span>
      ))}
      <span style={{ color: C.muted, fontSize: size - 2, marginLeft: 4 }}>
        {rating ? rating.toFixed(1) : "—"}
      </span>
    </span>
  );
}

function Badge({ children, color = C.violet }) {
  return (
    <span style={{
      background: color + "22", color, border: `1px solid ${color}55`,
      borderRadius: 99, padding: "3px 11px", fontSize: 11, fontWeight: 700,
      letterSpacing: .5, textTransform: "uppercase", whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

function Pill({ children, active, color = C.violet, onClick }) {
  return (
    <button onClick={onClick} className="bh" style={{
      padding: "6px 16px", borderRadius: 99, fontSize: 13, fontWeight: 600,
      cursor: "pointer", transition: "all .2s",
      background: active ? color : "transparent",
      color: active ? "#fff" : C.muted,
      border: `1.5px solid ${active ? color : C.border}`,
      boxShadow: active ? `0 0 16px ${color}55` : "none",
    }}>{children}</button>
  );
}

function Glass({ children, style = {}, className = "" }) {
  return (
    <div className={className} style={{
      background: C.card, border: `1px solid ${C.border}`,
      borderRadius: 20, padding: 24, ...style,
    }}>{children}</div>
  );
}

function Btn({ children, grad, loading, onClick, style = {} }) {
  return (
    <button onClick={onClick} disabled={!!loading} className="bh" style={{
      background: loading ? C.card2 : (grad || G.hot),
      color: "#fff", border: "none", borderRadius: 12,
      padding: "11px 26px", fontWeight: 700, fontSize: 14,
      cursor: loading ? "not-allowed" : "pointer",
      fontFamily: "'DM Sans',sans-serif", letterSpacing: .3,
      ...style,
    }}>
      {loading ? <span style={{ animation: "pulse 1s infinite", display:"inline-block" }}>Loading…</span> : children}
    </button>
  );
}

function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      position: "fixed", top: 24, right: 24, zIndex: 9999,
      background: G.hot, color: "#fff", padding: "13px 22px",
      borderRadius: 14, fontWeight: 700, fontSize: 14,
      boxShadow: "0 8px 32px rgba(255,60,172,.45)",
      animation: "slideR .3s ease",
    }}>{msg}</div>
  );
}

function Spinner() {
  return (
    <div style={{ textAlign: "center", padding: 80 }}>
      <div style={{
        width: 46, height: 46, border: `3px solid ${C.border}`,
        borderTop: `3px solid ${C.hot}`, borderRadius: "50%",
        animation: "spin .8s linear infinite", margin: "0 auto",
      }} />
      <p style={{ color: C.muted, marginTop: 14, fontSize: 14 }}>Loading…</p>
    </div>
  );
}

function Stat({ label, value, icon, color, delay = 0 }) {
  return (
    <Glass style={{ textAlign: "center", animation: `fadeUp .5s ease ${delay}s both` }}>
      <div style={{
        width: 50, height: 50, borderRadius: 14, margin: "0 auto 10px",
        background: color + "22", border: `1px solid ${color}44`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
      }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 800, fontFamily: "'Syne',sans-serif", color }}>{value}</div>
      <div style={{ fontSize: 11, color: C.muted, marginTop: 3, letterSpacing: .6, textTransform: "uppercase" }}>{label}</div>
    </Glass>
  );
}

/* ─── SVG DONUT ──────────────────────────────────────────── */
function Donut({ data, size = 170 }) {
  const total = data.reduce((s, d) => s + (d.v || 0), 0) || 1;
  let cursor = -90;
  const r = 60, cx = size / 2, cy = size / 2;
  const rad = d => (d * Math.PI) / 180;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {data.map((d, i) => {
          const angle = (d.v / total) * 360;
          const s = cursor; cursor += angle;
          const x1 = cx + r * Math.cos(rad(s)), y1 = cy + r * Math.sin(rad(s));
          const x2 = cx + r * Math.cos(rad(cursor - .01)), y2 = cy + r * Math.sin(rad(cursor - .01));
          const col = PALETTE[i % PALETTE.length];
          return (
            <path key={i}
              d={`M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${angle > 180 ? 1 : 0} 1 ${x2} ${y2}Z`}
              fill={col} stroke={C.card} strokeWidth={3}
              style={{ filter: `drop-shadow(0 0 7px ${col}99)` }} />
          );
        })}
        <circle cx={cx} cy={cy} r={36} fill={C.card} />
        <text x={cx} y={cy + 5} textAnchor="middle" fill={C.white} fontSize="13" fontWeight="700" fontFamily="Syne">{data.length}</text>
        <text x={cx} y={cy + 18} textAnchor="middle" fill={C.muted} fontSize="9" letterSpacing="1">CATS</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {data.map((d, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <div style={{ width: 9, height: 9, borderRadius: 3, background: PALETTE[i % PALETTE.length], flexShrink: 0 }} />
            <span style={{ color: C.muted }}>{d.label}</span>
            <span style={{ marginLeft: "auto", fontWeight: 700, paddingLeft: 14, fontFamily: "'Syne',sans-serif" }}>{d.v.toFixed(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── PRODUCTS TAB ───────────────────────────────────────── */
function ProductsTab() {
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [cat, setCat]               = useState("All");
  const [sort, setSort]             = useState("name-asc");
  const [page, setPage]             = useState(1);
  const [sel, setSel]               = useState(null);
  const [rv, setRv]                 = useState({ author: "", rating: 5, comment: "" });
  const [sk, setSk]                 = useState({ sku: "", quantity: 0 });
  const [busy, setBusy]             = useState(false);
  const [toast, setToast]           = useState("");
  const PER = 6;

  const flash = m => { setToast(m); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    fetch(`${API}/products`).then(r => r.json()).then(setProducts).finally(() => setLoading(false));
  }, []);

  const cats = ["All", ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const list = products
    .filter(p => cat === "All" || p.category === cat)
    .filter(p => [p.name, p.category, p.description].some(f => f?.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => {
      if (sort === "name-asc")    return (a.name||"").localeCompare(b.name||"");
      if (sort === "name-desc")   return (b.name||"").localeCompare(a.name||"");
      if (sort === "price-asc")   return (a.price||0) - (b.price||0);
      if (sort === "price-desc")  return (b.price||0) - (a.price||0);
      if (sort === "rating-desc") return (b.avgRating||0) - (a.avgRating||0);
      return 0;
    });

  const pages = Math.max(1, Math.ceil(list.length / PER));
  const shown = list.slice((page - 1) * PER, page * PER);
  useEffect(() => setPage(1), [search, cat, sort]);

  const doReview = async () => {
    setBusy(true);
    const r = await fetch(`${API}/add-review/${sel._id}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...rv, rating: +rv.rating }),
    });
    const u = await r.json();
    setProducts(ps => ps.map(p => p._id === u._id ? u : p));
    setSel(u); setRv({ author: "", rating: 5, comment: "" });
    flash("🌟 Review submitted!"); setBusy(false);
  };

  const doStock = async () => {
    setBusy(true);
    const r = await fetch(`${API}/update-stock/${sel._id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sku: sk.sku, quantity: +sk.quantity }),
    });
    const u = await r.json();
    setProducts(ps => ps.map(p => p._id === u._id ? u : p));
    setSel(u); setSk({ sku: "", quantity: 0 });
    flash("📦 Stock updated!"); setBusy(false);
  };

  if (loading) return <Spinner />;

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <Toast msg={toast} />

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(155px,1fr))", gap: 14, marginBottom: 26 }}>
        <Stat label="Products"  value={products.length} icon="📦" color={C.violet} delay={0}   />
        <Stat label="Categories" value={cats.length-1}  icon="🏷️" color={C.hot}    delay={.07} />
        <Stat label="Avg Rating" value={products.length?(products.reduce((s,p)=>s+(p.avgRating||0),0)/products.length).toFixed(1):"—"} icon="⭐" color={C.sun} delay={.14}/>
        <Stat label="Variants"   value={products.reduce((s,p)=>s+(p.variants?.length||0),0)} icon="🎨" color={C.lime} delay={.21}/>
      </div>

      {/* Toolbar */}
      <Glass style={{ marginBottom: 22, padding: "16px 18px" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ flex: "1 1 210px", position: "relative" }}>
            <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)" }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" style={{ paddingLeft: 36 }} />
          </div>
          <select value={sort} onChange={e => setSort(e.target.value)} style={{ flex: "0 0 175px" }}>
            <option value="name-asc">Name A→Z</option>
            <option value="name-desc">Name Z→A</option>
            <option value="price-asc">Price Low→High</option>
            <option value="price-desc">Price High→Low</option>
            <option value="rating-desc">Top Rated</option>
          </select>
          <span style={{ fontSize: 13, color: C.muted, whiteSpace: "nowrap" }}>{list.length} result{list.length !== 1 ? "s" : ""}</span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          {cats.map(c => <Pill key={c} active={cat===c} color={CAT[c]||C.violet} onClick={()=>setCat(c)}>{c}</Pill>)}
        </div>
      </Glass>

      {/* Grid */}
      {shown.length === 0 ? (
        <div style={{ textAlign: "center", padding: 80, color: C.muted }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>🕵️</div>
          <p style={{ fontSize: 17, fontWeight: 700 }}>No products found</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18, marginBottom: 26 }}>
          {shown.map((p, i) => {
            const col = CAT[p.category] || C.violet;
            return (
              <Glass key={p._id} className="lift" onClick={() => setSel(p)}
                style={{ cursor: "pointer", animation: `fadeUp .4s ease ${i*.06}s both`, position: "relative", overflow: "hidden" }}>
                <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${col},${col}66)` }} />
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                  <h3 style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:800, lineHeight:1.2, flex:1, marginRight:10 }}>{p.name}</h3>
                  <Badge color={col}>{p.category}</Badge>
                </div>
                <p style={{ color:C.muted, fontSize:13, lineHeight:1.6, marginBottom:12, minHeight:38 }}>
                  {p.description?.slice(0,82)}{p.description?.length>82?"…":""}
                </p>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                  <Stars rating={p.avgRating} />
                  <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:19, color:C.lime }}>${p.price?.toFixed(2)}</span>
                </div>
                {p.variants?.length > 0 && (
                  <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                    {p.variants.slice(0,4).map((v,j) => (
                      <span key={j} style={{
                        fontSize:11, borderRadius:6, padding:"2px 7px", fontWeight:600,
                        background: v.stock<10?"#ff380020":"#00f59320",
                        color:      v.stock<10?"#ff6060":C.lime,
                        border:`1px solid ${v.stock<10?"#ff380040":"#00f59340"}`,
                      }}>{v.sku}·{v.stock}</span>
                    ))}
                    {p.variants.length>4 && <span style={{fontSize:11,color:C.muted}}>+{p.variants.length-4}</span>}
                  </div>
                )}
                {p.reviews?.length>0 && <div style={{marginTop:10,fontSize:11,color:C.muted}}>💬 {p.reviews.length} review{p.reviews.length!==1?"s":""}</div>}
              </Glass>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display:"flex", justifyContent:"center", alignItems:"center", gap:7, marginBottom:8 }}>
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="bh"
            style={{ background:C.card2, color:page===1?C.muted:C.white, border:`1px solid ${C.border}`, borderRadius:10, padding:"8px 15px", cursor:page===1?"not-allowed":"pointer", fontSize:13 }}>← Prev</button>
          {Array.from({length:pages},(_,i)=>i+1).map(n=>(
            <button key={n} onClick={()=>setPage(n)} className="bh" style={{
              width:36, height:36, borderRadius:10, border:"none", cursor:"pointer", fontSize:13, fontWeight:700,
              background: n===page ? G.hot : C.card2, color: n===page?"#fff":C.muted,
              boxShadow: n===page ? "0 0 14px #ff3cac55" : "none",
            }}>{n}</button>
          ))}
          <button onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page===pages} className="bh"
            style={{ background:C.card2, color:page===pages?C.muted:C.white, border:`1px solid ${C.border}`, borderRadius:10, padding:"8px 15px", cursor:page===pages?"not-allowed":"pointer", fontSize:13 }}>Next →</button>
        </div>
      )}

      {/* Modal */}
      {sel && (
        <div onClick={e=>e.target===e.currentTarget&&setSel(null)} style={{
          position:"fixed", inset:0, background:"rgba(0,0,0,.75)", backdropFilter:"blur(7px)",
          display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20,
        }}>
          <div style={{
            background:C.card, border:`1px solid ${C.border}`, borderRadius:22, padding:30,
            width:"100%", maxWidth:560, maxHeight:"88vh", overflowY:"auto",
            animation:"popIn .32s ease", boxShadow:"0 28px 72px rgba(0,0,0,.65)",
          }}>
            <div style={{ height:4, background:G.rainbow, borderRadius:99, marginBottom:20 }} />
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800 }}>{sel.name}</h2>
              <button onClick={()=>setSel(null)} style={{ background:C.card2, border:`1px solid ${C.border}`, borderRadius:8, width:30, height:30, cursor:"pointer", color:C.muted, flexShrink:0 }}>✕</button>
            </div>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center", marginBottom:14 }}>
              <Badge color={CAT[sel.category]||C.violet}>{sel.category}</Badge>
              <Stars rating={sel.avgRating} size={15} />
              <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:20, color:C.lime, marginLeft:"auto" }}>${sel.price?.toFixed(2)}</span>
            </div>
            <p style={{ color:C.muted, lineHeight:1.7, marginBottom:22, fontSize:14 }}>{sel.description}</p>

            {sel.variants?.length>0 && (
              <div style={{ marginBottom:22 }}>
                <div style={{ fontSize:11, color:C.muted, textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>Variants</div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  {sel.variants.map((v,i)=>(
                    <div key={i} style={{ background:C.card2, border:`1px solid ${v.stock<10?"#ff380044":"#00f59322"}`, borderRadius:12, padding:"11px 13px" }}>
                      <div style={{ fontWeight:700, fontSize:13 }}>{v.sku}</div>
                      <div style={{ fontSize:12, color:C.muted, margin:"2px 0 6px" }}>{v.size&&`📏${v.size}`}{v.color&&` 🎨${v.color}`}</div>
                      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, color:v.stock<10?"#ff6060":C.lime }}>{v.stock} <span style={{fontSize:12,fontWeight:400,color:C.muted}}>in stock</span></div>
                      <div style={{ marginTop:7, height:4, background:"#ffffff0f", borderRadius:99 }}>
                        <div style={{ height:"100%", borderRadius:99, width:`${Math.min(v.stock*10,100)}%`, background:v.stock<10?"linear-gradient(90deg,#ff3800,#ff6060)":"linear-gradient(90deg,#00c6fb,#00f593)" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ background:C.card2, borderRadius:13, padding:16, marginBottom:18, border:`1px solid ${C.border}` }}>
              <div style={{ fontSize:11, color:C.sky, textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>📦 Update Stock</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
                <div><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5}}>SKU</label><input placeholder="SKU-001" value={sk.sku} onChange={e=>setSk(s=>({...s,sku:e.target.value}))} /></div>
                <div><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5}}>Qty</label><input type="number" value={sk.quantity} onChange={e=>setSk(s=>({...s,quantity:e.target.value}))} /></div>
              </div>
              <Btn grad={G.sky} onClick={doStock} loading={busy}>Update Stock</Btn>
            </div>

            <div style={{ marginBottom:18 }}>
              <div style={{ fontSize:11, color:C.muted, textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>⭐ Reviews ({sel.reviews?.length||0})</div>
              {sel.reviews?.length>0 ? (
                <div style={{ display:"flex", flexDirection:"column", gap:8, maxHeight:190, overflowY:"auto" }}>
                  {sel.reviews.map((r,i)=>(
                    <div key={i} style={{ background:C.card2, borderRadius:11, padding:"10px 14px", border:`1px solid ${C.border}` }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                        <span style={{ fontWeight:700, fontSize:13 }}>{r.author}</span>
                        <Stars rating={r.rating} size={12} />
                      </div>
                      <p style={{ fontSize:13, color:C.muted, lineHeight:1.5 }}>{r.comment}</p>
                    </div>
                  ))}
                </div>
              ) : <p style={{color:C.muted,fontSize:13}}>No reviews yet — be the first!</p>}
            </div>

            <div style={{ background:C.card2, borderRadius:13, padding:16, border:`1px solid ${C.border}` }}>
              <div style={{ fontSize:11, color:C.hot, textTransform:"uppercase", letterSpacing:1, marginBottom:12 }}>✍️ Write a Review</div>
              <div style={{ marginBottom:10 }}><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5}}>Name</label><input placeholder="Your name" value={rv.author} onChange={e=>setRv(f=>({...f,author:e.target.value}))} /></div>
              <div style={{ marginBottom:10 }}>
                <label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5}}>Rating</label>
                <div style={{display:"flex",gap:3}}>
                  {[1,2,3,4,5].map(n=>(
                    <button key={n} onClick={()=>setRv(f=>({...f,rating:n}))} style={{ fontSize:26, background:"none", border:"none", cursor:"pointer", color:n<=rv.rating?C.sun:"#2a2a44", transform:n<=rv.rating?"scale(1.15)":"scale(1)", transition:"transform .1s" }}>★</button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom:13 }}><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5}}>Comment</label><textarea rows={3} placeholder="Share your experience…" value={rv.comment} onChange={e=>setRv(f=>({...f,comment:e.target.value}))} style={{resize:"vertical"}} /></div>
              <Btn onClick={doReview} loading={busy}>Submit Review</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── ADD PRODUCT TAB ────────────────────────────────────── */
function AddProductTab() {
  const blank = { name:"", description:"", price:"", category:"", variants:[{sku:"",size:"",color:"",stock:""}] };
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [ok, setOk]     = useState("");
  const [err, setErr]   = useState({});

  const sf = (k,v) => setForm(f=>({...f,[k]:v}));
  const sv = (i,k,v) => setForm(f=>{ const vs=[...f.variants]; vs[i]={...vs[i],[k]:v}; return {...f,variants:vs}; });

  const validate = () => {
    const e={};
    if(!form.name.trim())  e.name="Required";
    if(!form.price)        e.price="Required";
    if(!form.category)     e.category="Required";
    form.variants.forEach((v,i)=>{ if(!v.sku.trim()) e[`s${i}`]="Required"; });
    setErr(e); return !Object.keys(e).length;
  };

  const submit = async () => {
    if(!validate()) return;
    setBusy(true);
    const res = await fetch(`${API}/add-product`,{
      method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({...form, price:+form.price, variants:form.variants.map(v=>({...v,stock:+v.stock}))}),
    });
    if(res.ok){ setOk("🎉 Product added!"); setForm(blank); setErr({}); }
    setBusy(false); setTimeout(()=>setOk(""),3500);
  };

  const CATS = ["Electronics","Clothing","Books","Food","Other"];

  return (
    <div style={{ maxWidth:650, margin:"0 auto", animation:"fadeUp .5s ease" }}>
      <Glass>
        <div style={{ height:4, background:G.rainbow, borderRadius:99, marginBottom:22 }} />
        <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, marginBottom:5 }}>Add New Product</h2>
        <p style={{ color:C.muted, fontSize:13, marginBottom:22 }}>Fill in the details below to list a product.</p>
        {ok && <div style={{ background:"#00f59322", border:"1px solid #00f59344", borderRadius:11, padding:"12px 16px", marginBottom:18, color:C.lime, fontWeight:700 }}>{ok}</div>}

        <div style={{ marginBottom:14 }}>
          <label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5,textTransform:"uppercase",letterSpacing:.6}}>Product Name *</label>
          <input placeholder="e.g. Wireless Headphones" value={form.name} onChange={e=>sf("name",e.target.value)} style={{borderColor:err.name?C.hot:undefined}} />
          {err.name && <span style={{color:C.hot,fontSize:12,marginTop:3,display:"block"}}>⚠ {err.name}</span>}
        </div>
        <div style={{ marginBottom:14 }}>
          <label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5,textTransform:"uppercase",letterSpacing:.6}}>Description</label>
          <textarea rows={3} placeholder="Describe the product…" value={form.description} onChange={e=>sf("description",e.target.value)} style={{resize:"vertical"}} />
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:22 }}>
          <div>
            <label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5,textTransform:"uppercase",letterSpacing:.6}}>Price ($) *</label>
            <input type="number" placeholder="29.99" value={form.price} onChange={e=>sf("price",e.target.value)} style={{borderColor:err.price?C.hot:undefined}} />
            {err.price && <span style={{color:C.hot,fontSize:12}}>⚠ {err.price}</span>}
          </div>
          <div>
            <label style={{fontSize:11,color:C.muted,display:"block",marginBottom:5,textTransform:"uppercase",letterSpacing:.6}}>Category *</label>
            <select value={form.category} onChange={e=>sf("category",e.target.value)} style={{borderColor:err.category?C.hot:undefined}}>
              <option value="">Select…</option>
              {CATS.map(c=><option key={c}>{c}</option>)}
            </select>
            {err.category && <span style={{color:C.hot,fontSize:12}}>⚠ {err.category}</span>}
          </div>
        </div>

        <div style={{ marginBottom:22 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <label style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:.6}}>Variants</label>
            <button className="bh" onClick={()=>sf("variants",[...form.variants,{sku:"",size:"",color:"",stock:""}])}
              style={{ background:C.violet+"22", color:C.violet, border:`1px solid ${C.violet}44`, borderRadius:8, padding:"5px 13px", cursor:"pointer", fontSize:13, fontWeight:700 }}>+ Add</button>
          </div>
          {form.variants.map((v,i)=>(
            <div key={i} style={{ background:C.card2, borderRadius:13, padding:14, marginBottom:10, border:`1px solid ${C.border}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <span style={{fontSize:13,fontWeight:700,color:C.violet}}>Variant {i+1}</span>
                {form.variants.length>1 && <button onClick={()=>sf("variants",form.variants.filter((_,j)=>j!==i))} style={{background:"#ff380022",color:"#ff6060",border:"none",borderRadius:6,padding:"3px 10px",cursor:"pointer",fontSize:13}}>Remove</button>}
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <div><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:4}}>SKU *</label><input placeholder="SKU-001" value={v.sku} onChange={e=>sv(i,"sku",e.target.value)} style={{borderColor:err[`s${i}`]?C.hot:undefined}} /></div>
                <div><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:4}}>Stock</label><input type="number" placeholder="0" value={v.stock} onChange={e=>sv(i,"stock",e.target.value)} /></div>
                <div><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:4}}>Size</label><input placeholder="S/M/L/XL" value={v.size} onChange={e=>sv(i,"size",e.target.value)} /></div>
                <div><label style={{fontSize:11,color:C.muted,display:"block",marginBottom:4}}>Color</label><input placeholder="Red/Blue" value={v.color} onChange={e=>sv(i,"color",e.target.value)} /></div>
              </div>
            </div>
          ))}
        </div>
        <Btn grad={G.rainbow} onClick={submit} loading={busy} style={{width:"100%",fontSize:15,padding:"13px"}}>🚀 Save Product</Btn>
      </Glass>
    </div>
  );
}

/* ─── LOW STOCK TAB ──────────────────────────────────────── */
function LowStockTab() {
  const [data, setData]   = useState([]);
  const [loading, setL]   = useState(true);
  const [sort, setSort]   = useState("asc");

  useEffect(()=>{
    fetch(`${API}/low-stock`).then(r=>r.json()).then(setData).finally(()=>setL(false));
  },[]);

  const all = data.flatMap(d=>d.variants.map(v=>({...v,p:d._id})));
  const sorted = [...data].sort((a,b)=>{
    const am=Math.min(...a.variants.map(v=>v.stock));
    const bm=Math.min(...b.variants.map(v=>v.stock));
    return sort==="asc"?am-bm:bm-am;
  });

  if(loading) return <Spinner />;

  return (
    <div style={{animation:"fadeUp .5s ease"}}>
      <div style={{display:"flex",alignItems:"center",gap:14,flexWrap:"wrap",marginBottom:22}}>
        <div style={{flex:1}}>
          <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,margin:0}}>⚠️ Low Stock Alert</h2>
          <p style={{color:C.muted,fontSize:13,marginTop:3}}>Variants with fewer than 10 units</p>
        </div>
        <select value={sort} onChange={e=>setSort(e.target.value)} style={{flex:"0 0 190px"}}>
          <option value="asc">Lowest First</option>
          <option value="desc">Highest First</option>
        </select>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:13,marginBottom:26}}>
        <Stat label="Out of Stock"  value={all.filter(v=>v.stock===0).length}       icon="🚫" color="#ff4444"  delay={0}   />
        <Stat label="Critical (<5)" value={all.filter(v=>v.stock>0&&v.stock<5).length} icon="🔴" color={C.hot} delay={.07} />
        <Stat label="Low (<10)"     value={all.length}  icon="🟡" color={C.sun}    delay={.14} />
        <Stat label="Products"      value={data.length} icon="📦" color={C.violet} delay={.21} />
      </div>

      {data.length===0 ? (
        <Glass style={{textAlign:"center",padding:80}}>
          <div style={{fontSize:60,marginBottom:14,animation:"bounce 2s infinite"}}>✅</div>
          <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,marginBottom:6}}>All Fully Stocked!</h3>
          <p style={{color:C.muted}}>Every variant is above the threshold.</p>
        </Glass>
      ) : sorted.map((item,idx)=>(
        <Glass key={idx} style={{marginBottom:15,animation:`fadeUp .4s ease ${idx*.07}s both`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:17,fontWeight:800}}>{item._id}</h3>
            <Badge color={C.hot}>{item.variants.length} variant{item.variants.length!==1?"s":""}</Badge>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:11}}>
            {item.variants.map((v,j)=>{
              const col = v.stock===0?"#ff2222":v.stock<5?C.hot:C.sun;
              return (
                <div key={j} style={{background:C.card2,borderRadius:12,padding:"13px 15px",border:`1px solid ${col}33`,boxShadow:v.stock===0?`0 0 18px ${col}1a`:"none"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                    <span style={{fontWeight:700,fontSize:13}}>{v.sku}</span>
                    {v.stock===0&&<Badge color="#ff2222">OUT</Badge>}
                    {v.stock>0&&v.stock<5&&<Badge color={C.hot}>LOW</Badge>}
                  </div>
                  <div style={{fontSize:12,color:C.muted,marginBottom:9}}>{v.size&&`📏${v.size}`}{v.color&&` 🎨${v.color}`}</div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:col}}>{v.stock}<span style={{fontSize:12,fontWeight:400,color:C.muted,marginLeft:4}}>units</span></div>
                  <div style={{marginTop:9,height:5,background:"#ffffff09",borderRadius:99}}>
                    <div style={{height:"100%",borderRadius:99,width:`${Math.min(v.stock*10,100)}%`,background:`linear-gradient(90deg,${col},${col}88)`,boxShadow:`0 0 7px ${col}66`}} />
                  </div>
                </div>
              );
            })}
          </div>
        </Glass>
      ))}
    </div>
  );
}

/* ─── ANALYTICS TAB ──────────────────────────────────────── */
function AnalyticsTab() {
  const [data, setData]     = useState([]);
  const [loading, setL]     = useState(true);
  const [view, setView]     = useState("bar");

  useEffect(()=>{
    fetch(`${API}/category-ratings`).then(r=>r.json()).then(setData).finally(()=>setL(false));
  },[]);

  const sorted = [...data].sort((a,b)=>b.avgCategoryRating-a.avgCategoryRating);
  const max    = Math.max(...data.map(d=>d.avgCategoryRating||0), 5);
  const best   = sorted[0], worst = sorted[sorted.length-1];
  const ICONS  = ["📱","👕","📚","🍔","📦"];

  if(loading) return <Spinner />;

  return (
    <div style={{animation:"fadeUp .5s ease"}}>
      <div style={{marginBottom:22}}>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,margin:0}}>📊 Category Analytics</h2>
        <p style={{color:C.muted,fontSize:13,marginTop:3}}>Average ratings across product categories</p>
      </div>

      {sorted.length>1 && (
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:24}}>
          <Glass style={{border:`1px solid ${C.lime}44`,animation:"fadeUp .4s ease"}}>
            <div style={{fontSize:11,color:C.lime,textTransform:"uppercase",letterSpacing:1,marginBottom:7}}>🏆 Best Rated</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800}}>{best?._id}</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:800,color:C.lime,marginTop:2}}>{best?.avgCategoryRating?.toFixed(2)}</div>
            <Stars rating={best?.avgCategoryRating} size={15} />
          </Glass>
          <Glass style={{border:`1px solid ${C.hot}44`,animation:"fadeUp .4s ease .07s both"}}>
            <div style={{fontSize:11,color:C.hot,textTransform:"uppercase",letterSpacing:1,marginBottom:7}}>📉 Needs Work</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800}}>{worst?._id}</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:800,color:C.hot,marginTop:2}}>{worst?.avgCategoryRating?.toFixed(2)}</div>
            <Stars rating={worst?.avgCategoryRating} size={15} />
          </Glass>
        </div>
      )}

      {/* Chart toggle */}
      <div style={{display:"flex",gap:8,marginBottom:18}}>
        {[["bar","📊 Bar"],["donut","🍩 Donut"],["hbar","📏 Horizontal"]].map(([t,l])=>(
          <Pill key={t} active={view===t} onClick={()=>setView(t)}>{l}</Pill>
        ))}
      </div>

      <Glass style={{marginBottom:22}}>
        {/* Vertical Bar */}
        {view==="bar" && (
          <div style={{display:"flex",alignItems:"flex-end",gap:10,height:150}}>
            {sorted.map((d,i)=>{
              const col=PALETTE[i%PALETTE.length];
              return (
                <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:5}}>
                  <span style={{fontSize:11,color:C.muted}}>{d.avgCategoryRating?.toFixed(1)}</span>
                  <div style={{width:"100%",borderRadius:"6px 6px 0 0",height:`${(d.avgCategoryRating/max)*110}px`,background:col,boxShadow:`0 0 14px ${col}55`,minHeight:4}} />
                  <span style={{fontSize:10,color:C.muted,textAlign:"center",lineHeight:1.2}}>{d._id}</span>
                </div>
              );
            })}
          </div>
        )}
        {/* Donut */}
        {view==="donut" && <Donut data={sorted.map(d=>({label:d._id||"?",v:d.avgCategoryRating||0}))} size={180} />}
        {/* Horizontal bars */}
        {view==="hbar" && (
          <div style={{display:"flex",flexDirection:"column",gap:15}}>
            {sorted.map((d,i)=>{
              const col=PALETTE[i%PALETTE.length];
              return (
                <div key={i} style={{animation:`fadeUp .4s ease ${i*.07}s both`}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                    <span style={{fontSize:14,fontWeight:700}}>{d._id||"?"}</span>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <Stars rating={d.avgCategoryRating} size={12} />
                      <span style={{fontSize:15,fontWeight:800,color:col,fontFamily:"'Syne',sans-serif",minWidth:34,textAlign:"right"}}>{d.avgCategoryRating?.toFixed(2)}</span>
                    </div>
                  </div>
                  <div style={{height:9,background:"#ffffff09",borderRadius:99,overflow:"hidden"}}>
                    <div style={{height:"100%",borderRadius:99,width:`${(d.avgCategoryRating/max)*100}%`,background:`linear-gradient(90deg,${col},${PALETTE[(i+1)%PALETTE.length]})`,boxShadow:`0 0 10px ${col}55`}} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Glass>

      {/* Cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:15}}>
        {sorted.map((d,i)=>{
          const col=PALETTE[i%PALETTE.length];
          return (
            <Glass key={i} style={{textAlign:"center",animation:`fadeUp .45s ease ${i*.07}s both`,border:`1px solid ${col}33`}}>
              <div style={{width:52,height:52,borderRadius:"50%",margin:"0 auto 12px",background:`${col}22`,border:`2px solid ${col}55`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>
                {ICONS[i%5]}
              </div>
              <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:800,marginBottom:5}}>{d._id||"Uncategorized"}</h3>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:38,fontWeight:800,color:col,textShadow:`0 0 28px ${col}55`}}>
                {d.avgCategoryRating?.toFixed(1)}
              </div>
              <div style={{fontSize:11,color:C.muted,marginBottom:9}}>avg rating</div>
              <Stars rating={d.avgCategoryRating} size={14} />
              <div style={{marginTop:12,height:4,background:"#ffffff09",borderRadius:99}}>
                <div style={{height:"100%",borderRadius:99,width:`${(d.avgCategoryRating/5)*100}%`,background:col,boxShadow:`0 0 7px ${col}88`}} />
              </div>
            </Glass>
          );
        })}
      </div>
    </div>
  );
}

/* ─── ROOT ───────────────────────────────────────────────── */
const NAV = [
  {label:"Products",  icon:"🛍️"},
  {label:"Add Product",icon:"➕"},
  {label:"Low Stock", icon:"⚠️"},
  {label:"Analytics", icon:"📊"},
];

export default function App() {
  const [tab, setTab] = useState(0);
  const views = [<ProductsTab/>,<AddProductTab/>,<LowStockTab/>,<AnalyticsTab/>];

  return (
    <div style={{minHeight:"100vh",background:C.dark}}>
      <style>{CSS}</style>

      {/* Ambient glow blobs */}
      <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
        <div style={{position:"absolute",width:580,height:580,borderRadius:"50%",background:"#784bff09",filter:"blur(80px)",top:-180,left:-80}} />
        <div style={{position:"absolute",width:460,height:460,borderRadius:"50%",background:"#ff3cac07",filter:"blur(80px)",bottom:-130,right:-80}} />
        <div style={{position:"absolute",width:280,height:280,borderRadius:"50%",background:"#00c6fb06",filter:"blur(60px)",top:"45%",left:"55%"}} />
      </div>

      {/* Header */}
      <header style={{position:"sticky",top:0,zIndex:100,background:`${C.card}ee`,backdropFilter:"blur(20px)",borderBottom:`1px solid ${C.border}`}}>
        <div style={{maxWidth:1200,margin:"0 auto",padding:"0 22px",display:"flex",alignItems:"center",height:66}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginRight:36}}>
            <div style={{width:36,height:36,borderRadius:11,background:G.hot,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,boxShadow:"0 0 18px #ff3cac55",animation:"glow 3s infinite"}}>🛒</div>
            <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:19,background:G.rainbow,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundSize:"200%",animation:"gradMove 4s ease infinite"}}>CatalogPro</span>
          </div>
          <nav style={{display:"flex",gap:3,flex:1}}>
            {NAV.map((n,i)=>(
              <button key={i} onClick={()=>setTab(i)} className="bh" style={{
                padding:"8px 16px",borderRadius:11,border:"none",cursor:"pointer",
                fontSize:13,fontWeight:700,fontFamily:"'DM Sans',sans-serif",transition:"all .2s",
                background:tab===i?G.hot:"transparent",
                color:tab===i?"#fff":C.muted,
                boxShadow:tab===i?"0 0 18px #ff3cac44":"none",
              }}>{n.icon} {n.label}</button>
            ))}
          </nav>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:C.muted}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.lime,animation:"pulse 2s infinite",boxShadow:`0 0 7px ${C.lime}`}} />
            Live
          </div>
        </div>
      </header>

      <main style={{maxWidth:1200,margin:"0 auto",padding:"30px 22px",position:"relative",zIndex:1}}>
        {views[tab]}
      </main>
    </div>
  );
}
