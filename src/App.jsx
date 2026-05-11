import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Search, Info, Zap, Flame, Droplets, Leaf, Ghost, Bug, Star } from 'lucide-react'
import './App.css'

const TYPE_COLORS = {
  electric: '#fbbf24',
  fire: '#ef4444',
  water: '#3b82f6',
  grass: '#10b981',
  poison: '#a855f7',
  flying: '#818cf8',
  bug: '#84cc16',
  normal: '#94a3b8',
  ground: '#b45309',
  fairy: '#f472b6',
  fighting: '#f97316',
  psychic: '#ec4899',
  rock: '#78716c',
  steel: '#64748b',
  ice: '#7dd3fc',
  ghost: '#6366f1',
  dragon: '#4f46e5',
  dark: '#1e293b'
}

function App() {
  const [pokemonList, setPokemonList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredPokemon, setFilteredPokemon] = useState([])

  useEffect(() => {
    fetchPokemon()
  }, [])

  useEffect(() => {
    const filtered = pokemonList.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toString().includes(searchTerm)
    )
    setFilteredPokemon(filtered)
  }, [searchTerm, pokemonList])

  const fetchPokemon = async () => {
    try {
      setLoading(true)
      // Fetching first 50 pokemon
      const response = await axios.get('https://pokeapi.co/api/v2/pokemon?limit=50')
      const detailedData = await Promise.all(
        response.data.results.map(async (p) => {
          const detail = await axios.get(p.url)
          return {
            name: p.name,
            id: detail.data.id,
            image: detail.data.sprites.other['official-artwork'].front_default,
            types: detail.data.types.map(t => t.type.name),
            weight: detail.data.weight,
            height: detail.data.height
          }
        })
      )
      setPokemonList(detailedData)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching pokemon:', error)
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header>
        <h1>PokeExplorer</h1>
        <div className="search-container">
          <Search className="search-icon" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or ID..." 
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {loading ? (
        <div className="loading-spinner"></div>
      ) : (
        <div className="pokemon-grid">
          {filteredPokemon.length > 0 ? (
            filteredPokemon.map((p) => (
              <div 
                key={p.id} 
                className="pokemon-card"
                style={{ '--type-color': TYPE_COLORS[p.types[0]] }}
              >
                <span className="pokemon-id">#{p.id.toString().padStart(3, '0')}</span>
                <img src={p.image} alt={p.name} className="pokemon-image" />
                <h2 className="pokemon-name">{p.name}</h2>
                <div className="types">
                  {p.types.map(type => (
                    <span 
                      key={type} 
                      className="type-badge"
                      style={{ borderBottom: `2px solid ${TYPE_COLORS[type]}` }}
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <Star size={48} className="icon-pulse" />
              <p>No Pokemon found matching your search.</p>
            </div>
          )}
        </div>
      )}
      
      <footer style={{ marginTop: '4rem', opacity: 0.5, fontSize: '0.9rem' }}>
        Built with React & PokeAPI • 2026
      </footer>
    </div>
  )
}

export default App
