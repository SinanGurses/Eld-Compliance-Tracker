import { useState, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const CITIES = [
  "New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "Dallas", "San Diego", "Austin", "Jacksonville", "Fort Worth", "Columbus", "San Francisco", "Charlotte", "Indianapolis", "Seattle", "Denver", "Washington", "Boston", "Miami", "Atlanta", "Detroit", "Toronto", "Montreal", "Vancouver", "Calgary", "Mexico City",
  "London", "Paris", "Berlin", "Madrid", "Rome", "Amsterdam", "Vienna", "Prague", "Warsaw", "Budapest", "Brussels", "Stockholm", "Oslo", "Copenhagen", "Helsinki", "Athens", "Dublin", "Lisbon", "Munich", "Frankfurt", "Hamburg", "Milan", "Barcelona", "Zurich", "Geneva",
  "Istanbul", "Ankara", "Izmir", "Bursa", "Antalya", "Adana", "Tokyo", "Seoul", "Beijing", "Shanghai", "Hong Kong", "Singapore", "Kuala Lumpur", "Mumbai", "Delhi", "Dubai", "Abu Dhabi", "Sydney", "Melbourne", "Cairo", "Cape Town"
].sort((a, b) => a.localeCompare(b));

function ChangeView({ bounds }) {
  const map = useMap();
  if (bounds && bounds.length > 0) {
    map.fitBounds(bounds, { padding: [50, 50] });
  }
  return null;
}

const AutocompleteInput = ({ label, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const filteredCities = CITIES.filter(c => c.toLowerCase().includes(value.toLowerCase())).slice(0, 10);

  return (
    <div style={inputGroup}>
      <label style={labelStyle}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          value={value}
          onChange={e => { onChange(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          style={inputStyle}
          placeholder={placeholder}
          required
        />
        {isOpen && value && filteredCities.length > 0 && (
          <ul style={dropdownStyle}>
            {filteredCities.map(city => (
              <li
                key={city}
                onMouseDown={() => { onChange(city); setIsOpen(false); }}
                style={dropdownItemStyle}
                onMouseOver={(e) => e.target.style.backgroundColor = '#f1f5f9'}
                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                {city}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

function App() {
  const reportRefs = useRef([]);
  const [formData, setFormData] = useState({ currentLocation: '', pickupLocation: '', dropoffLocation: '', cycleUsed: 0 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const DARK_COLOR = '#212529'; 
  const ACCENT_COLOR = '#d84315'; 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/calculate/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      alert("Server Connection Error!");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    const pdf = new jsPDF('l', 'mm', 'a4');
    for (let i = 0; i < reportRefs.current.length; i++) {
      if (!reportRefs.current[i]) continue;
      const canvas = await html2canvas(reportRefs.current[i], { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      if (i > 0) pdf.addPage('l', 'mm', 'a4');
      pdf.addImage(imgData, 'PNG', 10, 10, 277, (canvas.height * 277) / canvas.width);
    }
    pdf.save(`HOS_Log_${result.origin}_to_${result.destination}.pdf`);
  };

  const generateSvgPoints = (log_events) => {
    const yPos = { 'OFF DUTY': 12.5, 'SLEEPER': 37.5, 'DRIVING': 62.5, 'ON DUTY': 87.5 };
    let pointsArray = [];
    log_events.forEach(event => {
      const xStart = (event.start / 24) * 100;
      const xEnd = (event.end / 24) * 100;
      const y = yPos[event.status];
      pointsArray.push(`${xStart},${y}`);
      pointsArray.push(`${xEnd},${y}`);
    });
    return pointsArray.join(" ");
  };

  return (
    <div style={{ backgroundColor: '#f4f6f8', minHeight: '100vh', fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif', color: '#2c3e50' }}>
      
      <div style={{ backgroundColor: DARK_COLOR, color: 'white', padding: '20px 40px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <h1 style={{ margin: 0, fontSize: '24px', letterSpacing: '0.5px' }}>HOS Trip Planner & ELD Log</h1>
      </div>

      <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
        
        <div style={{ backgroundColor: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
          <h2 style={{ marginTop: 0, color: DARK_COLOR, fontSize: '18px', borderBottom: '2px solid #f0f2f5', paddingBottom: '12px', fontWeight: '700' }}>Create New Route</h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', alignItems: 'end', marginTop: '15px' }}>
            
            <AutocompleteInput label="Current Location" placeholder="e.g., Chicago" value={formData.currentLocation} onChange={(val) => setFormData({...formData, currentLocation: val})} />
            <AutocompleteInput label="Pickup Location" placeholder="e.g., Detroit" value={formData.pickupLocation} onChange={(val) => setFormData({...formData, pickupLocation: val})} />
            <AutocompleteInput label="Dropoff Location" placeholder="e.g., New York" value={formData.dropoffLocation} onChange={(val) => setFormData({...formData, dropoffLocation: val})} />
            
            <div style={inputGroup}>
              <label style={labelStyle}>Current Cycle Used (Hrs)</label>
              <input type="number" onChange={e => setFormData({...formData, cycleUsed: e.target.value})} style={inputStyle} required placeholder="e.g., 0" />
            </div>
            <button type="submit" disabled={loading} style={{...btnStyle, backgroundColor: DARK_COLOR}}>
              {loading ? 'CALCULATING...' : 'GENERATE LOG'}
            </button>
          </form>
        </div>

        {result && (
          <>
            <div style={{ backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '30px', border: '1px solid #e1e4e8' }}>
              <div style={{ padding: '15px 20px', backgroundColor: '#f8f9fa', borderBottom: '1px solid #e1e4e8', fontWeight: '700', color: DARK_COLOR, display: 'flex', justifyContent: 'space-between' }}>
                <span>📍 Route Map Preview</span>
                <span style={{ color: ACCENT_COLOR }}>Total Distance: {result.total_distance} Miles</span>
              </div>
              <div style={{ height: '350px', width: '100%' }}>
                <MapContainer center={result.coordinates[0] || [41.87, -87.62]} zoom={5} style={{ height: '100%', width: '100%' }}>
                  <ChangeView bounds={result.coordinates} />
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                  {result.coordinates.map((coord, idx) => <Marker key={idx} position={coord} />)}
                  {result.coordinates.length > 0 && <Polyline positions={result.coordinates} color={ACCENT_COLOR} weight={4} dashArray="8, 8" />}
                </MapContainer>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '25px' }}>
              <button onClick={downloadPDF} style={{ ...btnStyle, backgroundColor: '#c62828', padding: '12px 25px', fontSize: '15px', boxShadow: '0 4px 12px rgba(198, 40, 40, 0.3)' }}>
                📄 DOWNLOAD ALL DAYS AS PDF
              </button>
            </div>

            {result.days.map((day, index) => (
              <div key={index} style={{ marginBottom: '50px', display: 'flex', justifyContent: 'center' }}>
                <div ref={el => reportRefs.current[index] = el} style={{ backgroundColor: '#fff', width: '1050px', padding: '45px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', borderRadius: '8px', border: '1px solid #e1e4e8' }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `3px solid ${DARK_COLOR}`, paddingBottom: '20px', marginBottom: '25px' }}>
                     <div>
                       <h2 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: '900', color: DARK_COLOR, textTransform: 'uppercase', letterSpacing: '1px' }}>
                         Driver's Daily Log <span style={{fontSize: '18px', fontWeight: '700', color: ACCENT_COLOR, marginLeft: '10px'}}>(DAY {day.day_number})</span>
                       </h2>
                       <div style={{ fontSize: '15px', color: '#555', fontWeight: '500' }}>
                         <span style={{ color: DARK_COLOR, fontWeight: '700' }}>Pickup:</span> {result.origin} &nbsp;&nbsp;➔&nbsp;&nbsp; <span style={{ color: DARK_COLOR, fontWeight: '700' }}>Dropoff:</span> {result.destination}
                       </div>
                     </div>
                     <div style={{ textAlign: 'right', fontSize: '14px', lineHeight: '1.8', color: '#444' }}>
                       <div><strong style={{color: DARK_COLOR}}>Date:</strong> {day.date}</div>
                       <div><strong style={{color: DARK_COLOR}}>Carrier:</strong> GURSES Logistics</div>
                       <div><strong style={{color: DARK_COLOR}}>Truck No:</strong> {result.truck_no}</div>
                     </div>
                  </div>

                  <div style={{ display: 'flex', border: `2px solid ${DARK_COLOR}`, borderRadius: '4px', overflow: 'hidden' }}>
                    
                    <div style={{ width: '130px', display: 'flex', flexDirection: 'column', fontWeight: '700', fontSize: '12px', borderRight: `2px solid ${DARK_COLOR}`, backgroundColor: '#f8f9fa', color: DARK_COLOR }}>
                      <div style={{ height: '30px', backgroundColor: DARK_COLOR, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '1px' }}>STATUS</div>
                      <div style={{ height: '36px', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>1. Off Duty</div>
                      <div style={{ height: '36px', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>2. Sleeper Berth</div>
                      <div style={{ height: '36px', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>3. Driving</div>
                      <div style={{ height: '36px', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>4. On Duty</div>
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', backgroundColor: '#fff' }}>
                      <div style={{ height: '30px', backgroundColor: DARK_COLOR, color: '#fff', display: 'flex', fontSize: '11px', fontWeight: '600' }}>
                        {Array.from({length: 24}, (_, i) => (
                          <div key={i} style={{ flex: 1, textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {i === 0 ? 'M' : i === 12 ? 'N' : i < 12 ? i : i - 12}
                          </div>
                        ))}
                      </div>

                      <div style={{ position: 'absolute', top: '30px', left: 0, right: 0, bottom: 0, display: 'flex' }}>
                         {Array.from({length: 24}, (_, i) => (
                          <div key={i} style={{ flex: 1, borderRight: '1px solid #e5e7eb', position: 'relative' }}>
                             <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, borderLeft: '1px dashed #f3f4f6' }}></div>
                          </div>
                        ))}
                      </div>

                      <div style={{ position: 'relative', height: '144px', width: '100%' }}>
                        <div style={{ height: '36px', borderBottom: '1px solid #d1d5db' }}></div>
                        <div style={{ height: '36px', borderBottom: '1px solid #d1d5db' }}></div>
                        <div style={{ height: '36px', borderBottom: '1px solid #d1d5db' }}></div>
                        <div style={{ height: '36px' }}></div>
                        
                        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10 }}>
                          <polyline 
                            points={generateSvgPoints(day.log_events)} 
                            fill="none" 
                            stroke={ACCENT_COLOR} 
                            strokeWidth="1.25"
                            strokeLinejoin="round" 
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div style={{ width: '80px', borderLeft: `2px solid ${DARK_COLOR}`, display: 'flex', flexDirection: 'column', textAlign: 'center', backgroundColor: '#f8f9fa', color: DARK_COLOR }}>
                      <div style={{ height: '30px', backgroundColor: DARK_COLOR, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', letterSpacing: '1px' }}>TOTAL</div>
                      <div style={{ height: '36px', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '13px' }}>{day.totals.OFF_DUTY}</div>
                      <div style={{ height: '36px', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '13px' }}>{day.totals.SLEEPER}</div>
                      <div style={{ height: '36px', borderBottom: '1px solid #d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '13px' }}>{day.totals.DRIVING}</div>
                      <div style={{ height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '13px' }}>{day.totals.ON_DUTY}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: '30px', backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #e1e4e8' }}>
                    <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', color: DARK_COLOR, fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{color: ACCENT_COLOR}}>📋</span> Remarks & Events
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '13px', color: '#333' }}>
                      {day.log_events.map((e, i) => (
                        <div key={i} style={{ backgroundColor: '#fff', padding: '12px', borderRadius: '6px', borderLeft: `4px solid ${ACCENT_COLOR}`, boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                          <strong style={{ color: DARK_COLOR, display: 'inline-block', width: '100px' }}>{e.startStr} - {e.endStr}</strong> 
                          <span style={{color: '#666'}}>|</span> {e.remark}
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

const inputGroup = { display: 'flex', flexDirection: 'column', gap: '6px' };
const labelStyle = { fontSize: '13px', fontWeight: '700', color: '#4b5563' };
const inputStyle = { 
  width: '100%', boxSizing: 'border-box', padding: '12px 15px', 
  border: '1px solid #cbd5e1', borderRadius: '8px', 
  fontSize: '14px', fontWeight: '600', color: '#1e293b', 
  outline: 'none', transition: 'border-color 0.2s', backgroundColor: '#f8fafc' 
};
const dropdownStyle = { 
  position: 'absolute', top: '100%', left: 0, right: 0, 
  backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', 
  zIndex: 1000, listStyle: 'none', padding: 0, margin: '4px 0', 
  maxHeight: '200px', overflowY: 'auto', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' 
};
const dropdownItemStyle = { 
  padding: '10px 15px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', 
  color: '#334155', fontWeight: '500', transition: 'background-color 0.1s' 
};
const btnStyle = { 
  padding: '14px 20px', color: '#fff', border: 'none', borderRadius: '8px', 
  cursor: 'pointer', fontWeight: '800', fontSize: '14px', transition: 'all 0.3s' 
};

export default App;