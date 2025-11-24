// Dynamic Destinations Page
(function(){
  document.addEventListener('DOMContentLoaded', init);
    async function init(){
      try {
        const activities = await activitiesAPI.getAll();
        injectRegions(activities);
      } catch(e){
        console.error('Failed loading activities for regions', e);
      }
    }

    function injectRegions(activities){
      const grid = document.getElementById('regions-grid');
      if(!grid) return;
      const byLocation = groupBy(activities, a => (a.location||'Unknown').trim());
      const topLocations = Object.keys(byLocation).slice(0,6);
      if(topLocations.length === 0){
        grid.innerHTML = '<div class="col-12 text-muted">No region data available.</div>';
        return;
      }
      grid.innerHTML = topLocations.map(loc => {
        const acts = byLocation[loc] || [];
        return regionCard(loc, acts);
      }).join('');
    }

    function regionCard(loc, acts){
      const sample = acts.slice(0,3).map(a=>escapeHtml(a.title)).join(', ') || 'Adventures available';
      const tag = loc.length>10? 'Travel' : 'Explore';
      return `<div class="col-md-4"><div class="destination-card p-3 h-100 bg-light">\n      <h5 class="fw-bold mb-1">${escapeHtml(loc)}</h5>\n      <p class="small text-muted mb-2">${sample}</p>\n      <div><span class="tag-badge">${tag}</span><span class="tag-badge">${acts.length} activities</span></div>\n      <a href="offer.html" class="small-link text-success fw-semibold">View activities →</a>\n    </div></div>`;
    }

  function groupBy(arr, fn){
    return arr.reduce((acc,item)=>{const k=fn(item);(acc[k]=acc[k]||[]).push(item);return acc;},{});
  }
  function escapeHtml(str){return String(str||'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));}
})();
