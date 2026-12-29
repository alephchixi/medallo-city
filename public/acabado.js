{
  const key = 'mcs-acabado';
  let saved = 'solarpunk';
  try {
    const stored = localStorage.getItem(key);
    if (stored === 'solarpunk' || stored === 'cyberpunk' || stored === 'rockola') saved = stored;
  } catch {}
  document.documentElement.dataset.acabado = saved;
}
