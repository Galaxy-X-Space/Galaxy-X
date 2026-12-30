 // Attach 3D tilt viewer to APOD & Detail Modal photos (without hijacking gallery cards!)
(function () {
  const modal = document.getElementById('viewer3dModal');
  const stage = document.getElementById('viewer3dStage');
  const img3d = document.getElementById('viewer3dImg');
  const title3d = document.getElementById('viewer3dTitle');
  const closeBtn = document.getElementById('close3dViewer');
  if (!modal || !stage || !img3d || !closeBtn) return;

  let scale = 1, rotX = 0, rotY = 0;

  function updateTransform() {
    img3d.style.transform = `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }

  function closeViewer() {
    modal.style.display = 'none';
  }

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG' || t.id === 'viewer3dImg') return;
    // Do NOT collide with .gallery-card click handler (which opens the full Mission Dossier modal)
    if (t.closest('.gallery-card')) return;

    img3d.src = t.src;
    if (title3d) title3d.textContent = t.alt || 'Deep Space 3D View';
    scale = 1; rotX = 0; rotY = 0;
    updateTransform();
    modal.style.display = 'flex';
  });

  stage.addEventListener('mousemove', (e) => {
    const rect = stage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rotY = x * 24;
    rotX = -y * 24;
    updateTransform();
  });

  stage.addEventListener('touchmove', (e) => {
    if (!e.touches.length) return;
    const rect = stage.getBoundingClientRect();
    const x = (e.touches[0].clientX - rect.left) / rect.width - 0.5;
    const y = (e.touches[0].clientY - rect.top) / rect.height - 0.5;
    rotY = x * 24;
    rotX = -y * 24;
    updateTransform();
  }, { passive: true });

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    scale = Math.min(3, Math.max(0.7, scale + (e.deltaY < 0 ? 0.15 : -0.15)));
    updateTransform();
  }, { passive: false });

  document.getElementById('zoomIn3d')?.addEventListener('click', () => { scale = Math.min(3, scale + 0.25); updateTransform(); });
  document.getElementById('zoomOut3d')?.addEventListener('click', () => { scale = Math.max(0.7, scale - 0.25); updateTransform(); });
  document.getElementById('reset3d')?.addEventListener('click', () => { scale = 1; rotX = 0; rotY = 0; updateTransform(); });
  closeBtn.addEventListener('click', closeViewer);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeViewer(); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'flex') closeViewer();
  });
})();
