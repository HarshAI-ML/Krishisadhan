import React, { useEffect, useMemo, useState } from "react";
import "./Rent.css";
import { rentalsAPI } from "../../utils/api";

const today = new Date();
const iso = (d) => new Date(d).toISOString().slice(0, 10);

const Rent = () => {
  const [filters, setFilters] = useState({ q: "", category: "", location: "", min_price: "", max_price: "", date: "" });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [datesById, setDatesById] = useState({}); // { [id]: { start: yyyy-mm-dd, end: yyyy-mm-dd, availableQty?: number } }
  const [cart, setCart] = useState([]); // [{ equipment, name, start_date, end_date }]
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const res = await rentalsAPI.listEquipment(filters);
      if (!res.ok) { setError("Failed to load equipment"); setItems([]); }
      else { setItems(await res.json()); }
    } catch {
      setError("Failed to load equipment");
    } finally {
      setLoading(false);
    }
  };

  // Auto-load all equipment on first render (no filters)
  useEffect(() => { load(); }, []);

  const updateDate = (id, key, value) => setDatesById((m) => ({ ...m, [id]: { start: m[id]?.start || iso(today), end: m[id]?.end || iso(today), ...m[id], [key]: value } }));

  const checkAvailability = async (it) => {
    const d = datesById[it.id] || { start: iso(today), end: iso(today) };
    const res = await rentalsAPI.availability(it.id, d.start, d.end);
    if (res.ok) {
      const data = await res.json();
      setDatesById((m)=>({ ...m, [it.id]: { ...d, availableQty: data.available_quantity } }));
    }
  };

  const addToCart = (it) => {
    const d = datesById[it.id] || { start: iso(today), end: iso(today) };
    if (!d.start || !d.end) return;
    const entry = { equipment: it.id, name: it.name, start_date: d.start, end_date: d.end };
    setCart((c)=> [entry, ...c.filter(e=>!(e.equipment===entry.equipment && e.start_date===entry.start_date && e.end_date===entry.end_date))]);
  };

  const removeFromCart = (idx) => setCart(cart.filter((_,i)=>i!==idx));

  const checkout = async () => {
    setMessage("");
    const res = await rentalsAPI.checkout(cart.map(i=>({ equipment: i.equipment, start_date: i.start_date, end_date: i.end_date })));
    if (res && res.ok) { setCart([]); setMessage("Booking confirmed!"); }
    else { try { const j = await res.json(); setMessage(j.detail || "Booking failed"); } catch { setMessage("Booking failed"); } }
  };

  // Search button is always enabled; filters are optional

  return (
    <div className="rent">
      <div className="rent-header">
        <h1>Rent Equipment</h1>
        <p>Search, check availability, add to cart, and book.</p>
      </div>
      <div className="layout">
        <aside className="filters">
          <div className="field"><label>Search</label><input value={filters.q} onChange={(e)=>setFilters({...filters, q:e.target.value})} placeholder="Search name/description" /></div>
          <div className="grid two">
            <div className="field"><label>Category</label><input value={filters.category} onChange={(e)=>setFilters({...filters, category:e.target.value})} placeholder="e.g. Tractor" /></div>
            <div className="field"><label>Location</label><input value={filters.location} onChange={(e)=>setFilters({...filters, location:e.target.value})} placeholder="e.g. Pune" /></div>
          </div>
          <div className="grid two">
            <div className="field"><label>Min Price</label><input type="number" value={filters.min_price} onChange={(e)=>setFilters({...filters, min_price:e.target.value})} /></div>
            <div className="field"><label>Max Price</label><input type="number" value={filters.max_price} onChange={(e)=>setFilters({...filters, max_price:e.target.value})} /></div>
          </div>
          <div className="field"><label>Date</label><input type="date" value={filters.date} onChange={(e)=>setFilters({...filters, date:e.target.value})} /></div>
          <div className="muted" style={{marginBottom:8}}>Filters are optional. Results load by default.</div>
          <div className="actions">
            <button className="btn" onClick={()=>{ load(); }} disabled={loading}>{loading?"Loading...":"Search"}</button>
            <button className="btn secondary" onClick={()=>{ setFilters({ q:"", category:"", location:"", min_price:"", max_price:"", date:"" }); setTimeout(load,0); }}>Reset</button>
          </div>
          {error && <div className="muted" style={{color:"red"}}>{error}</div>}
        </aside>

        <main className="results">
          {items.length===0 ? (
            <div className="empty">No equipment found for your criteria.</div>
          ) : (
            <div className="cards">
              {items.map((it)=>(
                <div key={it.id} className="card">
                  <div className="imgwrap">{it.image_url ? <img src={it.image_url} alt={it.name} /> : <div className="img-fallback">📷</div>}</div>
                  <div className="info">
                    <div className="row"><h3>{it.name}</h3><span className="chip">{it.category || 'General'}</span></div>
                    <div className="sub">₹{it.daily_price}/day • {it.location || 'N/A'}</div>
                    <p className="desc">{it.description || 'No description provided.'}</p>
                    <div className="grid two">
                      <div className="field"><label>Start</label><input type="date" value={(datesById[it.id]?.start)||iso(today)} onChange={(e)=>updateDate(it.id,'start',e.target.value)} /></div>
                      <div className="field"><label>End</label><input type="date" value={(datesById[it.id]?.end)||iso(today)} onChange={(e)=>updateDate(it.id,'end',e.target.value)} /></div>
                    </div>
                    <div className="actions">
                      <button className="btn" onClick={()=>checkAvailability(it)}>Check Availability</button>
                      <button className="btn primary" onClick={()=>addToCart(it)}>Add to Cart</button>
                    </div>
                    {typeof datesById[it.id]?.availableQty === 'number' && (
                      <div className="muted">Available: {datesById[it.id].availableQty}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        <aside className="cart">
          <div className="cart-head"><h3>Cart</h3>{cart.length>0 && <button className="btn tiny" onClick={()=>setCart([])}>Clear</button>}</div>
          {cart.length===0 ? (
            <div className="empty">Your cart is empty</div>
          ) : (
            <div className="cart-list">
              {cart.map((c,idx)=>(
                <div key={`${c.equipment}-${c.start_date}-${c.end_date}-${idx}`} className="cart-item">
                  <div className="meta"><div className="title">{c.name}</div><div className="price">{c.start_date} → {c.end_date}</div></div>
                  <button className="btn tiny danger" onClick={()=>removeFromCart(idx)}>Remove</button>
                </div>
              ))}
            </div>
          )}
          <div className="cart-summary">
            <div>Total items: {cart.length}</div>
            <button className="btn primary" disabled={cart.length===0} onClick={checkout}>Proceed to Book</button>
            {message && <div className="muted" style={{marginTop:8}}>{message}</div>}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Rent;


