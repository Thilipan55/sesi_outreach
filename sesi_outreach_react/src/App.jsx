import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Activity, Camera, ShieldCheck, Wifi, Laptop } from 'lucide-react';

function App() {
  const [data, setData] = useState({ image: '', stats: [] });
  // State to hold the IP Camera URL from the input box
  const [ipUrl, setIpUrl] = useState('https://10.199.192.234:8080/video'); 

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws");
    ws.onmessage = (event) => {
      setData(JSON.parse(event.data));
    };
    return () => ws.close();
  }, []);

  // --- API CALL TO SWITCH CAMERA ---
  const switchCamera = async (source) => {
    try {
      await fetch("http://localhost:8000/set_camera", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: source })
      });
    } catch (error) {
      console.error("Failed to switch camera source", error);
    }
  };

  const hasDefects = data.stats && data.stats.length > 0;

  const glassCardStyle = {
    backgroundColor: 'rgba(28, 28, 30, 0.65)', 
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '24px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
    overflow: 'hidden'
  };

  return (
    <div style={{ 
      backgroundColor: '#000000', 
      backgroundImage: 'radial-gradient(circle at 50% 0%, #1c1c1e 0%, #000000 80%)',
      minHeight: '100vh', width: '100%', color: '#f5f5f7', 
      padding: '2.5rem 3rem', boxSizing: 'border-box', 
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif' 
    }}>
      
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ padding: '8px', backgroundColor: 'rgba(10, 132, 255, 0.15)', borderRadius: '12px' }}>
            <Activity color="#0a84ff" size={26} strokeWidth={2} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '600', letterSpacing: '-0.03em' }}>
            SESI Vision
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: '500', color: '#86868b', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '6px 14px', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
             <span style={{ width: '8px', height: '8px', backgroundColor: '#32d74b', borderRadius: '50%', boxShadow: '0 0 8px #32d74b' }}></span>
             System Active
          </div>
          <div style={{ backgroundColor: '#ffffff', padding: '6px 16px', borderRadius: '100px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
            <img src="/sesi.png" alt="SESI Logo" style={{ height: '32px', objectFit: 'contain' }} />
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Left Column: Video Feed */}
        <div style={{ gridColumn: 'span 8', ...glassCardStyle }}>
          
          {/* New Camera Control Panel */}
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Camera size={18} color="#86868b" strokeWidth={1.5} />
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: '500', color: '#d2d2d7' }}>Live Source Control</h2>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              {/* Input for IP Address */}
              <input 
                type="text" 
                value={ipUrl}
                onChange={(e) => setIpUrl(e.target.value)}
                placeholder="http://IP:8080/video"
                style={{ backgroundColor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '8px 12px', borderRadius: '8px', outline: 'none', fontSize: '0.85rem', width: '220px' }}
              />
              {/* Switch to IP Button */}
              <button onClick={() => switchCamera(ipUrl)} style={{ backgroundColor: 'rgba(10, 132, 255, 0.2)', color: '#0a84ff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 500 }}>
                <Wifi size={14} /> Connect IP
              </button>
              {/* Switch to Webcam Button */}
              <button onClick={() => switchCamera("0")} style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#f5f5f7', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 500 }}>
                <Laptop size={14} /> Local Cam
              </button>
            </div>

          </div>
          
          {/* Video Player */}
          <div style={{ padding: '1rem', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.2)' }}>
            {data.image ? (
              <img src={`data:image/jpeg;base64,${data.image}`} alt="AI Stream" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }} />
            ) : (
              <span style={{ color: '#86868b', fontSize: '0.95rem' }}>Initializing camera module...</span>
            )}
          </div>
        </div>

        {/* Right Column: Analytics (Unchanged) */}
        <div style={{ gridColumn: 'span 4', ...glassCardStyle }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={18} color="#86868b" strokeWidth={1.5} />
            <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: '500', color: '#d2d2d7' }}>Real-Time Diagnostics</h2>
          </div>
          
          <div style={{ padding: '1.5rem', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            {hasDefects ? (
              <div style={{ flexGrow: 1, width: '100%', minHeight: '350px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.stats} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#f5f5f7', fontSize: 13, fontWeight: 500}} width={100} />
                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)', rx: 8}} contentStyle={{ backgroundColor: 'rgba(28, 28, 30, 0.9)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', color: '#f5f5f7', boxShadow: '0 10px 20px rgba(0,0,0,0.5)' }} itemStyle={{ color: '#f5f5f7', fontWeight: 500 }} />
                    <Bar dataKey="confidence" radius={[0, 8, 8, 0]} barSize={28}>
                      {data.stats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.confidence > 70 ? '#ff453a' : '#ff9f0a'} /> 
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ padding: '20px', backgroundColor: 'rgba(50, 215, 75, 0.1)', borderRadius: '50%', marginBottom: '1.5rem' }}>
                  <ShieldCheck size={48} color="#32d74b" strokeWidth={1.5} />
                </div>
                <p style={{ margin: 0, fontWeight: '600', color: '#f5f5f7', fontSize: '1.25rem', letterSpacing: '-0.02em' }}>System Nominal</p>
                <p style={{ margin: '8px 0 0 0', fontSize: '0.95rem', color: '#86868b', maxWidth: '80%' }}>No surface anomalies detected in the current optical frame.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;