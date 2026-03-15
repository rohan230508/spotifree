import { useState, useRef, useEffect } from 'react';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, 
  Search, Home, Library, PlusSquare, Heart, 
  Download, Menu, X 
} from 'lucide-react';

const DUMMY_SONGS = [
  {
    id: 1,
    title: 'Neon Heights',
    artist: 'Synthwave Dreams',
    cover: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2022/10/18/audio_31c2730e64.mp3', // Note: Using Pixabay free tracks as placeholders
    duration: '2:14'
  },
  {
    id: 2,
    title: 'Acoustic Breeze',
    artist: 'Chill Acoustics',
    cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf58f.mp3',
    duration: '2:37'
  },
  {
    id: 3,
    title: 'Summer Nights',
    artist: 'Vapor Lofi',
    cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2022/03/15/audio_1b6d1f9ba8.mp3',
    duration: '2:01'
  },
  {
    id: 4,
    title: 'Cyberpunk City',
    artist: 'Future Beats',
    cover: 'https://images.unsplash.com/photo-1542314831-c6a4d142b467?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2022/11/22/audio_145d0edb64.mp3',
    duration: '2:25'
  },
  {
    id: 5,
    title: 'Lofi Study',
    artist: 'Chillhop Beats',
    cover: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2022/01/18/audio_d0a13f69d2.mp3',
    duration: '2:18'
  },
  {
    id: 6,
    title: 'Midnight Drive',
    artist: 'Retrowave',
    cover: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2023/10/06/audio_a168a7f28d.mp3',
    duration: '2:45'
  },
  {
    id: 7,
    title: 'Piano Reflections',
    artist: 'Classical Calm',
    cover: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2021/11/24/audio_b2877cc85e.mp3',
    duration: '1:58'
  },
  {
    id: 8,
    title: 'Tech House Vibes',
    artist: 'DJ Groove',
    cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80',
    url: 'https://cdn.pixabay.com/audio/2022/02/10/audio_fc862cfec3.mp3',
    duration: '2:31'
  }
];

export default function App() {
  const [currentSong, setCurrentSong] = useState(DUMMY_SONGS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [apiSongs, setApiSongs] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [likedSongs, setLikedSongs] = useState(() => JSON.parse(localStorage.getItem('likedSongs') || '[]'));
  const [offlineSongs, setOfflineSongs] = useState(() => JSON.parse(localStorage.getItem('offlineSongs') || '[]'));
  const [playlists, setPlaylists] = useState(() => JSON.parse(localStorage.getItem('playlists') || '[]'));
  const audioRef = useRef(null);

  useEffect(() => { localStorage.setItem('likedSongs', JSON.stringify(likedSongs)); }, [likedSongs]);
  useEffect(() => { localStorage.setItem('offlineSongs', JSON.stringify(offlineSongs)); }, [offlineSongs]);
  useEffect(() => { localStorage.setItem('playlists', JSON.stringify(playlists)); }, [playlists]);

  const filteredSongs = DUMMY_SONGS.filter(song => 
    song.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    song.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setApiSongs([]);
      return;
    }
    
    setIsSearching(true);
    const debounceTimer = setTimeout(async () => {
      try {
        const response = await fetch(`https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(searchQuery)}`);
        const result = await response.json();
        
        if (result.status === "SUCCESS" && result.data && result.data.results) {
          const mappedSongs = result.data.results.map(track => {
            // Get the highest quality audio link
            const bestAudio = track.downloadUrl && track.downloadUrl.length > 0 
              ? track.downloadUrl[track.downloadUrl.length - 1].link 
              : '';
              
            // Get the highest quality image link
            const bestImage = track.image && track.image.length > 0
              ? track.image[track.image.length - 1].link
              : 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&q=80';

            // Extract the primary artist
            const primaryArtist = track.primaryArtists ? track.primaryArtists.split(',')[0] : 'Unknown Artist';
            
            // Format duration string if we just have seconds
            const seconds = track.duration ? parseInt(track.duration) : 0;
            const formattedDuration = seconds > 0 ? `${Math.floor(seconds/60)}:${(seconds%60).toString().padStart(2, '0')}` : '0:00';

            return {
              id: track.id,
              title: track.name || 'Unknown Title',
              artist: primaryArtist,
              cover: bestImage,
              url: bestAudio,
              duration: formattedDuration,
              isFullSong: true
            };
          }).filter(song => song.url); // Ensure we only get tracks that actually have an MP3 URL
        
          setApiSongs(mappedSongs);
        } else {
          setApiSongs([]);
        }
      } catch (error) {
        console.error("Error fetching from iTunes API", error);
        setApiSongs([]);
      } finally {
        setIsSearching(false);
      }
    }, 700);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play();
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentSong]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const nextSong = () => {
    const currentIndex = DUMMY_SONGS.findIndex(s => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % DUMMY_SONGS.length;
    setCurrentSong(DUMMY_SONGS[nextIndex]);
    setIsPlaying(true);
  };

  const prevSong = () => {
    const currentIndex = DUMMY_SONGS.findIndex(s => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + DUMMY_SONGS.length) % DUMMY_SONGS.length;
    setCurrentSong(DUMMY_SONGS[prevIndex]);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio) {
      const currentProgress = (audio.currentTime / audio.duration) * 100;
      setProgress(currentProgress);
    }
  };

  const handleProgressBarClick = (e) => {
    const bar = e.currentTarget;
    const clickPosition = e.clientX - bar.getBoundingClientRect().left;
    const percentage = clickPosition / bar.offsetWidth;
    const newTime = percentage * audioRef.current.duration;
    audioRef.current.currentTime = newTime;
    setProgress(percentage * 100);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const toggleLike = (song, e) => {
    if (e) e.stopPropagation();
    if (likedSongs.find(s => s.id === song.id)) {
      setLikedSongs(likedSongs.filter(s => s.id !== song.id));
    } else {
      setLikedSongs([...likedSongs, song]);
    }
  };

  const createPlaylist = (e) => {
    if (e) e.preventDefault();
    const name = prompt('Enter playlist name:');
    if (name) {
      const newPlaylist = { id: Date.now(), name, songs: [] };
      setPlaylists([...playlists, newPlaylist]);
      setCurrentView(`playlist-${newPlaylist.id}`);
      setIsSidebarOpen(false);
    }
  };

  const handleAddToPlaylist = (song, e) => {
    if (e) e.stopPropagation();
    if (playlists.length === 0) {
      alert("Please create a playlist first from the sidebar!");
      return;
    }
    const msg = playlists.map((p, i) => `${i + 1}: ${p.name}`).join('\n');
    const idx = prompt(`Enter playlist number to add to:\n${msg}`);
    if (!idx) return;
    const selected = playlists[parseInt(idx) - 1];
    if (selected) {
      if (!selected.songs.find(s => s.id === song.id)) {
        const updated = playlists.map(pl => pl.id === selected.id ? {...pl, songs: [...pl.songs, song]} : pl);
        setPlaylists(updated);
        alert(`Added to ${selected.name}`);
      } else {
        alert("Song already in playlist");
      }
    }
  };

  const renderSongList = (songs, showAddToPlaylist = true) => (
    <div className="search-results-list">
      {songs.map((song) => (
        <div 
          key={`list-${song.id}`} 
          className="search-result-item"
          onClick={() => {
            setCurrentSong(song);
            setIsPlaying(true);
          }}
        >
          <img src={song.cover} alt={song.title} />
          <div className="song-details">
            <span className="title">{song.title}</span>
            <span className="artist">{song.artist}</span>
          </div>
          <div className="actions">
            <button className="download-icon-btn" onClick={(e) => toggleLike(song, e)}>
              <Heart size={20} fill={likedSongs.find(s=>s.id === song.id) ? "var(--spotify-green)" : "none"} color={likedSongs.find(s=>s.id === song.id) ? "var(--spotify-green)" : "var(--text-secondary)"} />
            </button>
            <button 
              className="download-icon-btn"
              onClick={(e) => downloadSong(song, e)}
              title="Download for offline playback"
            >
              <Download size={20} />
            </button>
            {showAddToPlaylist && (
              <button className="download-icon-btn" title="Add to Playlist" onClick={(e) => handleAddToPlaylist(song, e)}>
                <PlusSquare size={20}/>
              </button>
            )}
            <button className="play-button-small static" onClick={(e) => {
              e.stopPropagation();
              setCurrentSong(song);
              setIsPlaying(true);
            }}>
              <Play fill="black" size={20} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const downloadSong = async (song, e) => {
    if (e) e.stopPropagation();
    if (!offlineSongs.find(s => s.id === song.id)) {
      setOfflineSongs([...offlineSongs, song]);
    }
    alert("Added to Offline Downloads!");
    try {
      const response = await fetch(song.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${song.title} - ${song.artist}.mp3`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading song:', error);
      alert('Could not download song. Please try again later.');
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const MobileMenuToggle = () => (
    <button 
      className="mobile-menu-toggle"
      onClick={() => setIsSidebarOpen(!isSidebarOpen)}
    >
      {isSidebarOpen ? <X /> : <Menu />}
    </button>
  );

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="logo-container">
          <svg viewBox="0 0 24 24" fill="currentColor" className="spotify-logo">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.84.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.18-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.381 4.26-1.261 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
          </svg>
          <h2>Spotifree</h2>
          <MobileMenuToggle />
        </div>
        
        <nav className="nav-links">
          <a href="#" className={currentView === 'home' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentView('home'); setIsSidebarOpen(false); }}><Home size={24} /> <span>Home</span></a>
          <a href="#" className={currentView === 'search' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentView('search'); setIsSidebarOpen(false); }}><Search size={24} /> <span>Search</span></a>
          <a href="#" className={currentView === 'library' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentView('library'); setIsSidebarOpen(false); }}><Library size={24} /> <span>Your Library</span></a>
        </nav>

        <div className="nav-links mt-6">
          <a href="#" onClick={(e) => { e.preventDefault(); createPlaylist(e); }}><PlusSquare size={24} /> <span>Create Playlist</span></a>
          <a href="#" className={currentView === 'liked' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentView('liked'); setIsSidebarOpen(false); }}><Heart size={24} fill={likedSongs.length > 0 ? 'var(--spotify-green)' : 'none'} color={likedSongs.length > 0 ? 'var(--spotify-green)' : 'currentColor'} /> <span>Liked Songs <span className="sidebar-badge">{likedSongs.length > 0 ? likedSongs.length : ''}</span></span></a>
          <a href="#" className={currentView === 'offline' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentView('offline'); setIsSidebarOpen(false); }}><Download size={24} color={offlineSongs.length > 0 ? 'var(--spotify-green)' : 'currentColor'} /> <span>Offline Downloads <span className="sidebar-badge">{offlineSongs.length > 0 ? offlineSongs.length : ''}</span></span></a>
        </div>

        <div className="sidebar-divider"></div>

        <div className="playlists-list">
          {playlists.length === 0 && <p className="playlist-hint">Create a playlist to see it here</p>}
          {playlists.map(p => (
            <p key={`sidebar-pl-${p.id}`} className={currentView === `playlist-${p.id}` ? 'active-playlist' : ''} onClick={() => { setCurrentView(`playlist-${p.id}`); setIsSidebarOpen(false); }}>{p.name} <span className="sidebar-badge">{p.songs.length}</span></p>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header className="top-bar">
          <div className="nav-arrows">
            <button className="nav-btn">&lt;</button>
            <button className="nav-btn">&gt;</button>
            <div className="mobile-only-menu">
               <MobileMenuToggle />
            </div>
          </div>
          {currentView === 'search' && (
            <div className="search-input-container">
              <Search size={20} className="search-icon" />
              <input 
                type="text" 
                placeholder="What do you want to listen to?" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </div>
          )}
          <div className="user-profile">
            <button className="upgrade-btn">Explore Premium (Fake)</button>
            <div className="avatar">U</div>
          </div>
        </header>

        <div className="content-scroll">
          {currentView === 'home' ? (
            <>
              <div className="hero-section">
                <h1 className="greeting">Good Evening</h1>
                <div className="quick-grid">
                  {DUMMY_SONGS.slice(0, 6).map((song) => (
                    <div 
                      key={`quick-${song.id}`}
                      className="quick-card"
                      onClick={() => {
                        setCurrentSong(song);
                        setIsPlaying(true);
                      }}
                    >
                      <img src={song.cover} alt={song.title} />
                      <span>{song.title}</span>
                      <button className="play-button-small" onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSong(song);
                        setIsPlaying(true);
                      }}>
                        <Play fill="black" size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <section className="section">
                <h2>Free Legal Jams For You</h2>
                <p className="subtitle">Enjoy ad-free music from independent artists.</p>
                <div className="cards-grid">
                  {DUMMY_SONGS.map((song) => (
                    <div 
                      key={song.id} 
                      className="card"
                      onClick={() => {
                        setCurrentSong(song);
                        setIsPlaying(true);
                      }}
                    >
                      <div className="card-image-container">
                        <img src={song.cover} alt={song.title} />
                        <button className="play-button-large">
                          <Play fill="black" size={24} />
                        </button>
                      </div>
                      <h3>{song.title}</h3>
                      <p>{song.artist}</p>
                      <div className="card-actions">
                        <button 
                          className="download-btn"
                          onClick={(e) => { e.stopPropagation(); downloadSong(song, e); }}
                          title="Download for offline playback"
                        >
                          <Download size={14} /> Offline
                        </button>
                        <button 
                          className="like-card-btn"
                          onClick={(e) => toggleLike(song, e)}
                          title="Like song"
                        >
                          <Heart size={14} fill={likedSongs.find(s => s.id === song.id) ? 'var(--spotify-green)' : 'none'} color={likedSongs.find(s => s.id === song.id) ? 'var(--spotify-green)' : 'var(--text-secondary)'} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <div className="search-view">
              <h2>Browse All</h2>
              {searchQuery && <p className="subtitle">Searching for "{searchQuery}"</p>}
              
              {isSearching ? (
                <div className="no-results">
                  <h3>Loading music worldwide...</h3>
                </div>
              ) : searchQuery && apiSongs.length > 0 ? (
                renderSongList(apiSongs)
              ) : !searchQuery && filteredSongs.length > 0 ? (
                renderSongList(filteredSongs)
              ) : searchQuery ? (
                <div className="no-results">
                  <h3>No results found for "{searchQuery}"</h3>
                  <p>Check the spelling or try a different language/song.</p>
                </div>
              ) : (
                <div className="no-results">
                  <p>Type a song, artist, or language to start streaming over 50M+ valid tracks!</p>
                </div>
              )}
            </div>
          )}

          {currentView === 'liked' && (
            <div className="search-view">
              <h2>Liked Songs</h2>
              <p className="subtitle">Your favorite tracks.</p>
              {likedSongs.length > 0 ? renderSongList(likedSongs) : <div className="no-results"><p>No liked songs yet.</p></div>}
            </div>
          )}

          {currentView === 'offline' && (
            <div className="search-view">
              <h2>Offline Downloads</h2>
              <p className="subtitle">Play these anywhere, anytime.</p>
              {offlineSongs.length > 0 ? renderSongList(offlineSongs, false) : <div className="no-results"><p>No offline songs yet.</p></div>}
            </div>
          )}

          {currentView === 'library' && (
            <div className="search-view">
              <h2>Your Library</h2>
              <div className="cards-grid">
                <div className="card" onClick={() => setCurrentView('liked')}>
                  <div className="card-image-container" style={{background: 'linear-gradient(135deg, #450af5, #c4efd9)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Heart size={48} fill="white" color="white" />
                  </div>
                  <h3>Liked Songs</h3>
                  <p>{likedSongs.length} songs</p>
                </div>
                <div className="card" onClick={() => setCurrentView('offline')}>
                  <div className="card-image-container" style={{background: 'linear-gradient(135deg, #1DB954, #121212)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Download size={48} color="white" />
                  </div>
                  <h3>Offline Downloads</h3>
                  <p>{offlineSongs.length} songs</p>
                </div>
                {playlists.map(p => (
                  <div className="card" key={`lib-${p.id}`} onClick={() => setCurrentView(`playlist-${p.id}`)}>
                    <div className="card-image-container" style={{background: '#282828', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      <Library size={48} color="white" />
                    </div>
                    <h3>{p.name}</h3>
                    <p>{p.songs.length} songs</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentView.startsWith('playlist-') && (() => {
            const p = playlists.find(pl => `playlist-${pl.id}` === currentView);
            if (!p) return null;
            return (
              <div className="search-view">
                <h2>{p.name}</h2>
                <p className="subtitle">Custom Playlist</p>
                {p.songs.length > 0 ? renderSongList(p.songs, false) : <div className="no-results"><p>No songs in this playlist.</p></div>}
              </div>
            );
          })()}
        </div>
      </div>

      {/* Player Controls (Bottom Bar) */}
      <div className="player-bar">
        <div className="now-playing">
          <img src={currentSong.cover} alt="Now Playing" />
          <div className="song-info">
            <div className="song-title">{currentSong.title}</div>
            <div className="song-artist">{currentSong.artist}</div>
          </div>
          <Heart size={20} className="like-btn" fill={likedSongs.find(s=>s.id === currentSong.id) ? "var(--spotify-green)" : "none"} color={likedSongs.find(s=>s.id === currentSong.id) ? "var(--spotify-green)" : "var(--text-secondary)"} onClick={() => toggleLike(currentSong)} style={{cursor: 'pointer'}} />
        </div>

        <div className="player-controls-container">
          <div className="player-controls">
            <button className="control-btn" onClick={prevSong}><SkipBack fill="white" size={20} /></button>
            <button className="play-pause-btn" onClick={togglePlay}>
              {isPlaying ? <Pause fill="black" size={24} /> : <Play fill="black" size={24} />}
            </button>
            <button className="control-btn" onClick={nextSong}><SkipForward fill="white" size={20} /></button>
          </div>
          <div className="progress-container">
            <span className="time">{formatTime(audioRef.current?.currentTime || 0)}</span>
            <div className="progress-bar-bg" onClick={handleProgressBarClick}>
              <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="time">{currentSong.duration}</span>
          </div>
        </div>

        <div className="volume-controls">
          <Volume2 size={20} />
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={volume}
            onChange={handleVolumeChange}
            className="volume-slider"
          />
        </div>
      </div>

      <audio 
        ref={audioRef}
        src={currentSong.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextSong}
      />
    </div>
  );
}
