(function () {
  'use strict';
  const { Storage, Icons } = window.FF;
  
  function renderHome() {
    const c = document.getElementById('view-home');
    if (!c) return;
    
    // Bento Logic
    c.innerHTML = `
      <header><h1>Nexora OS</h1></header>
      <div class="home-bento-grid">
        <div class="bento-card bento-span-12"><h2>Daily Briefing</h2><p>Data loading...</p></div>
        <div class="bento-card bento-span-6"><h2>Focus Dial</h2><div id="gauge-container"></div></div>
        <div class="bento-card bento-span-6"><h2>Tasks</h2><p>Syncing...</p></div>
      </div>
    `;
    // We will hook the 3D Gauges and Theme Props here in the next update
  }

  function init() {
    console.log("Nexora Flagship Engine Initializing...");
    renderHome();
  }
  
  window.addEventListener('DOMContentLoaded', init);
})();
