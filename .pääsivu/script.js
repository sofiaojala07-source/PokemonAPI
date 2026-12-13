const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');
const resultDiv = document.getElementById('result');
const errorMsg = document.getElementById('errorMsg');

// Pokémon-tyyppien värit (kortin taustaan)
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

// Kuuntelee "Hae"-nappia
searchBtn.addEventListener('click', fetchPokemon);

// Hakee Pokémonin tiedot PokeAPI:sta
function fetchPokemon() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    showError("Kirjoita Pokémonin nimi tai ID!");
    return;
  }

  const url = `https://pokeapi.co/api/v2/pokemon/${query}`;

  fetch(url)
    .then(response => {
      if (!response.ok) throw new Error("Pokémonia ei löytynyt!");
      return response.json();
    })
    .then(data => {
      showPokemon(data);
      clearError();
    })
    .catch(error => showError(error.message));
}

// Näyttää Pokémonin kortin ja värjää sen tyypin mukaan
function showPokemon(pokemon) {
  const name = capitalize(pokemon.name);
  const types = pokemon.types.map(t => t.type.name);
  const mainType = types[0];
  const color = typeColors[mainType] || "#999";

  const image = pokemon.sprites.front_default;
  const weight = (pokemon.weight / 10).toFixed(1);
  const height = (pokemon.height / 10).toFixed(1);

  resultDiv.innerHTML = `
    <h2>${name} (#${pokemon.id})</h2>
    <img src="${image}" alt="${name}">
    <p><strong>Tyyppi:</strong> ${types.join(", ")}</p>
    <p><strong>Paino:</strong> ${weight} kg</p>
    <p><strong>Pituus:</strong> ${height} m</p>
  `;

  // Muutetaan kortin väri Pokémonin tyypin perusteella
  resultDiv.style.background = `linear-gradient(135deg, ${color} 40%, #ffffff20)`;

  resultDiv.classList.remove("hidden");
}

// Näyttää virheilmoituksen
function showError(message) {
  errorMsg.textContent = message;
  resultDiv.classList.add("hidden");
}

// Tyhjentää virheet
function clearError() {
  errorMsg.textContent = "";
}

// Iso alkukirjain
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

