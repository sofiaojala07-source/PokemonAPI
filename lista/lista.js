// lista/lista.js — fetch all Pokémon, render 3-per-row grid, color buttons by type
(function(){
  const apiUrl = 'https://pokeapi.co/api/v2/pokemon?limit=100000&offset=0';
  const listEl = document.getElementById('pokemonList');
  const loadingEl = document.getElementById('loading');
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  const typeColors = {
    normal: '#A8A77A', fire:'#EE8130', water:'#6390F0', electric:'#F7D02C', grass:'#7AC74C', ice:'#96D9D6', fighting:'#C22E28', poison:'#A33EA1', ground:'#E2BF65', flying:'#A98FF3', psychic:'#F95587', bug:'#A6B91A', rock:'#B6A136', ghost:'#735797', dragon:'#6F35FC', dark:'#705746', steel:'#B7B7CE', fairy:'#D685AD'
  };

  function setLoading(text){ loadingEl.textContent = text }

  function colorForTypes(types){
    if(!types || types.length===0) return '#888';
    if(types.length===1) return typeColors[types[0]] || '#888';
    const left = typeColors[types[0]] || '#888';
    const right = typeColors[types[1]] || '#666';
    return `linear-gradient(90deg, ${left} 0%, ${right} 100%)`;
  }

  function createCard(p){
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.className = 'poke-btn';
    btn.style.background = colorForTypes(p.types);
    btn.setAttribute('data-name', p.name);

    const img = document.createElement('img');
    img.alt = p.name;
    img.src = p.image || '';

    const name = document.createElement('div');
    name.className = 'poke-name';
    name.textContent = p.name.replace(/-/g,' ');

    btn.appendChild(img);
    btn.appendChild(name);

    btn.addEventListener('click', ()=> showModal(p));

    li.appendChild(btn);
    listEl.appendChild(li);
  }

  function showModal(p){
    modalBody.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'modal-body';
    const h = document.createElement('h3'); h.textContent = p.name.replace(/-/g,' ');
    const img = document.createElement('img'); img.src = p.image || '';
    const typesWrap = document.createElement('div'); typesWrap.className = 'types';
    p.types.forEach(t=>{
      const pill = document.createElement('div'); pill.className = 'type-pill'; pill.textContent = t; pill.style.background = typeColors[t] || '#777'; typesWrap.appendChild(pill);
    });
    const stats = document.createElement('div');
    stats.innerHTML = `<strong>Stats</strong><br>${p.stats.map(s=>`${s.stat.name}: ${s.base_stat}`).join('<br>')}`;

    container.appendChild(h);
    container.appendChild(img);
    container.appendChild(typesWrap);
    container.appendChild(stats);
    modalBody.appendChild(container);

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden','false');
  }

  modalClose.addEventListener('click', ()=>{ modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); });
  modal.addEventListener('click', (e)=>{ if(e.target===modal) { modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); } });

  async function fetchAll(){
    try{
      setLoading('Haetaan lista…');
      const res = await fetch(apiUrl);
      const json = await res.json();
      const results = json.results || [];
      setLoading(`Löytyi ${results.length} pokémoneja — ladataan tiedot taustalla...`);

      // fetch details in batches to avoid too many open requests
      const batchSize = 50;
      for(let i=0;i<results.length;i+=batchSize){
        const batch = results.slice(i,i+batchSize);
        const details = await Promise.all(batch.map(r=>fetch(r.url).then(r2=>r2.json()).catch(()=>null)));
        details.forEach(d=>{
          if(!d) return;
          const types = (d.types||[]).map(t=>t.type.name);
          const image = (d.sprites && d.sprites.other && d.sprites.other['official-artwork'] && d.sprites.other['official-artwork'].front_default) || d.sprites.front_default || '';
          const stats = (d.stats || []).map(s=>({stat:s.stat, base_stat:s.base_stat}));
          const p = { name: d.name, types, image, stats };
          createCard(p);
        });
        setLoading(`Ladattu ${Math.min(i+batchSize, results.length)} / ${results.length}`);
        // tiny yield to render
        await new Promise(r=>setTimeout(r, 50));
      }
      setLoading('Valmis — selaa listaa. Klikkaa pokémonia nähdäksesi tiedot.');
    }catch(err){ console.error(err); setLoading('Virhe haettaessa tietoja. Tarkista verkko.') }
  }

  // start
  if(listEl){ fetchAll(); }
})();
