const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const resultDiv = document.getElementById("result");
const errorMsg = document.getElementById("errorMsg");

searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    showError("Kirjoita Pokémonin nimi!");
    return;
  }
  fetchEvolutionChain(query);
});

async function fetchEvolutionChain(pokemonName) {
  try {
    resultDiv.innerHTML = "🔍 Haetaan evoluutioketjua...";
    clearError();

    // 1️⃣ Haetaan Pokémonin species-tiedot
    const pokemonResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    if (!pokemonResponse.ok) throw new Error("Pokémonia ei löytynyt!");
    const pokemonData = await pokemonResponse.json();
    const speciesUrl = pokemonData.species.url;

    // 2️⃣ Haetaan species-data → evoluutioketjun URL
    const speciesResponse = await fetch(speciesUrl);
    const speciesData = await speciesResponse.json();
    const evolutionUrl = speciesData.evolution_chain.url;

    // 3️⃣ Haetaan evoluutioketjun data
    const evoResponse = await fetch(evolutionUrl);
    const evoData = await evoResponse.json();

    // 4️⃣ Parsitaan evoluutioketju
    const chainNames = [];
    parseChain(evoData.chain, chainNames);

    // 5️⃣ Haetaan jokaiselle Pokémonille kuva
   const pokemonDetails = await Promise.all(
      chainNames.map(async name => {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`);
        const data = await res.json();
        const mainType = data.types[0].type.name;
        return {
          name: capitalize(name),
          image: data.sprites.other["official-artwork"].front_default || data.sprites.front_default,
          type: mainType,
          color: typeColors[mainType] || "#999"
        };
      })
    );

    // 6️⃣ Näytetään tulokset
    displayEvolution(pokemonDetails);

  } catch (err) {
    showError(err.message);
    resultDiv.innerHTML = "";
  }
}

// 🔁 Käy läpi evoluutioketjun rekursiivisesti
function parseChain(chainLink, chainArray) {
  chainArray.push(chainLink.species.name);
  if (chainLink.evolves_to.length > 0) {
    chainLink.evolves_to.forEach(next => parseChain(next, chainArray));
  }
}

// 🎨 Näyttää sekä nimet että kuvat
function displayEvolution(pokemons) {
  const namesHtml = pokemons
    .map(p => `<div class="evo-card">${p.name}</div>`)
    .join('<span class="arrow"> ➜ </span>');

  const imagesHtml = pokemons
    .map(p => `
      <div class="evo-img">
        <img src="${p.image}" alt="${p.name}">
        <p>${p.name}</p>
      </div>
    `)
    .join('<span class="arrow"> ➜ </span>');

  resultDiv.innerHTML = `
    <div class="evolution-images">${imagesHtml}</div>
  `;
}

// 🧩 Apufunktiot
function showError(msg) {
  errorMsg.textContent = msg;
}

function clearError() {
  errorMsg.textContent = "";
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// TESTATAAN LISÄTÄ TYYPPI VÄRI TAUSTALLE

const typeColors = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD"
};

function displayEvolution(pokemons) {
  const chainHtml = pokemons
    .map(p => `
      <div class="evo-box" style="background: linear-gradient(135deg, ${p.color} 40%, #ffffff20)">
        <img src="${p.image}" alt="${p.name}">
        <p>${p.name}</p>
        <span class="type-label">${p.type}</span>
      </div>
    `)
    .join('<span class="arrow"> ➜ </span>');

  resultDiv.innerHTML = `
    <h2>Evoluutioketju</h2>
    <div class="evolution-chain">${chainHtml}</div>
  `;
}
