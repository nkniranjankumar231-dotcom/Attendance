let currentLat = null, currentLng = null;
setInterval(()=>{ document.getElementById('clock').innerText = new Date().toLocaleString('en-IN'); }, 1000);

function getSettings(){
  return {
    lat: parseFloat(localStorage.getItem('officeLat') || 28.6139),
    lng: parseFloat(localStorage.getItem('officeLng') || 77.2090),
    radius: parseFloat(localStorage.getItem('radius') || 200)
  }
}
function saveSettings(){
  localStorage.setItem('officeLat', document.getElementById('officeLat').value);
  localStorage.setItem('officeLng', document.getElementById('officeLng').value);
  localStorage.setItem('radius', document.getElementById('radius').value);
  alert('Office location save ho gayi!');
}
function saveEmployee(){
  localStorage.setItem('empName', document.getElementById('empName').value);
  localStorage.setItem('empId', document.getElementById('empId').value);
  alert('The employee has been saved');
}
function getLocation(){
  if(!navigator.geolocation){ alert('GPS supported nahi hai'); return; }
  document.getElementById('locationText').innerText = 'Locating...';
  navigator.geolocation.getCurrentPosition(pos => {
    currentLat = pos.coords.latitude;
    currentLng = pos.coords.longitude;
    const s = getSettings();
    const dist = calcDistance(currentLat, currentLng, s.lat, s.lng);
    document.getElementById('locationText').innerText = `Lat: ${currentLat.toFixed(6)}, Lng: ${currentLng.toFixed(6)}`;
    document.getElementById('distanceText').innerText = `Office se doori: ${Math.round(dist)}m | Allowed: ${s.radius}m | ${dist <= s.radius ? '✅ Inside Office' : '❌ Outside Office'}`;
  }, err => alert('GPS Error: ' + err.message), { enableHighAccuracy: true, timeout: 10000 });
}
function calcDistance(lat1, lon1, lat2, lon2){
  const R = 6371000;
  const dLat = (lat2-lat1)*Math.PI/180;
  const dLon = (lon2-lon1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
function markAttendance(type){
  const name = localStorage.getItem('empName') || document.getElementById('empName').value;
  const id = localStorage.getItem('empId') || document.getElementById('empId').value;
  if(!name || !id){ alert('Pehle Name aur ID dalo'); return; }
  if(currentLat === null){ alert('Pehle Get Live GPS Location dabao'); return; }
  const s = getSettings();
  const dist = Math.round(calcDistance(currentLat, currentLng, s.lat, s.lng));
  if(dist > s.radius){ alert(`Aap office se ${dist}m door ho. Allowed ${s.radius}m hai.`); return; }
  const records = JSON.parse(localStorage.getItem('attendance') || '[]');
  records.push({ name, id, type, time: new Date().toLocaleString('en-IN'), distance: dist + 'm', lat: currentLat, lng: currentLng });
  localStorage.setItem('attendance', JSON.stringify(records));
  document.getElementById('status').innerText = `${type} Successful ✅ - ${new Date().toLocaleTimeString('en-IN')}`;
  renderList();
}
function renderList(){
  const records = JSON.parse(localStorage.getItem('attendance') || '[]');
  document.getElementById('attendanceList').innerHTML = records.map(r => `<tr><td>${r.name}</td><td>${r.id}</td><td>${r.type}</td><td>${r.time}</td><td>${r.distance}</td></tr>`).join('');
}
function exportCSV(){
  const records = JSON.parse(localStorage.getItem('attendance') || '[]');
  let csv = 'Name,ID,Type,Time,Distance,Lat,Lng\n' + records.map(r => `${r.name},${r.id},${r.type},${r.time},${r.distance},${r.lat},${r.lng}`).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv'})); a.download = 'attendance.csv'; a.click();
}
function clearData(){ if(confirm('Do you want to delete all data?')){ localStorage.removeItem('attendance'); renderList(); } }
window.onload = () => {
  const s = getSettings();
  document.getElementById('officeLat').value = s.lat;
  document.getElementById('officeLng').value = s.lng;
  document.getElementById('radius').value = s.radius;
  document.getElementById('empName').value = localStorage.getItem('empName') || '';
  document.getElementById('empId').value = localStorage.getItem('empId') || '';
  renderList();
}