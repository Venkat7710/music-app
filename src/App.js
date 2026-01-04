import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, List, Music, Mic, User, Plus, Search, LogOut, Upload } from 'lucide-react';

/**
 * --- MOCK DATA (Simulating MongoDB Content) ---
 * 22-30 Songs as requested, plus podcasts.
 * Using public domain/copyright-free placeholders for demonstration.
 */
const MOCK_DB = {
  users: [
    { id: 1, username: 'admin', email: 'admin@test.com', password: 'password', role: 'admin' },
    { id: 2, username: 'user', email: 'user@test.com', password: 'password', role: 'user' }
  ],
  music: Array.from({ length: 25 }, (_, i) => ({
    _id: `song_${i + 1}`,
    title: `Track Number ${i + 1} - ${['Lo-Fi Chill', 'Upbeat Pop', 'Classic Rock', 'Jazz Vibes', 'Synthwave'][i % 5]}`,
    artist: `Artist ${String.fromCharCode(65 + (i % 5))}`,
    album: `Album ${Math.floor(i / 5) + 1}`,
    duration: 180 + (i * 5),
    // Using a sample generic MP3 for all tracks to ensure playability in preview
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 
    cover: `https://picsum.photos/seed/${i + 1}/300/300`,
    type: 'music'
  })),
  podcasts: [
    { _id: 'pod_1', title: 'Tech Talk Daily', artist: 'Tech Host', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', cover: 'https://picsum.photos/seed/pod1/300/300', type: 'podcast' },
    { _id: 'pod_2', title: 'History Unleashed', artist: 'History Buff', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', cover: 'https://picsum.photos/seed/pod2/300/300', type: 'podcast' },
    { _id: 'pod_3', title: 'True Crime Hour', artist: 'Mystery Solver', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', cover: 'https://picsum.photos/seed/pod3/300/300', type: 'podcast' },
    { _id: 'pod_4', title: 'Cooking 101', artist: 'Chef Gordon', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', cover: 'https://picsum.photos/seed/pod4/300/300', type: 'podcast' },
    { _id: 'pod_5', title: 'Meditation Minutes', artist: 'Zen Master', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', cover: 'https://picsum.photos/seed/pod5/300/300', type: 'podcast' },
  ]
};

// --- STYLES (No Tailwind - Pure CSS) ---
const styles = {
  app: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: '#121212',
    color: '#ffffff',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
  },
  flexContainer: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden'
  },
  sidebar: {
    width: '240px',
    backgroundColor: '#000000',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    borderRight: '1px solid #282828'
  },
  mainContent: {
    flex: 1,
    background: 'linear-gradient(180deg, #1e1e1e 0%, #121212 100%)',
    overflowY: 'auto',
    padding: '32px'
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#b3b3b3',
    textDecoration: 'none',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    padding: '10px 0',
    transition: 'color 0.2s'
  },
  navItemActive: {
    color: '#ffffff'
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '24px',
    paddingTop: '20px'
  },
  card: {
    backgroundColor: '#181818',
    padding: '16px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  cardImage: {
    width: '100%',
    aspectRatio: '1/1',
    objectFit: 'cover',
    borderRadius: '4px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
  },
  cardTitle: {
    fontSize: '16px',
    fontWeight: '700',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    margin: 0
  },
  cardSub: {
    fontSize: '14px',
    color: '#a7a7a7',
    margin: 0
  },
  playerBar: {
    height: '90px',
    backgroundColor: '#181818',
    borderTop: '1px solid #282828',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 16px',
    zIndex: 100
  },
  authContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#121212'
  },
  authBox: {
    backgroundColor: '#000000',
    padding: '40px',
    borderRadius: '8px',
    width: '400px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  input: {
    padding: '12px',
    borderRadius: '4px',
    border: '1px solid #333',
    backgroundColor: '#2a2a2a',
    color: 'white',
    fontSize: '14px'
  },
  button: {
    padding: '14px',
    borderRadius: '50px',
    border: 'none',
    backgroundColor: '#1db954',
    color: 'black',
    fontWeight: 'bold',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '10px'
  },
  iconButton: {
    background: 'none',
    border: 'none',
    color: '#b3b3b3',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  progressBar: {
    width: '100%',
    height: '4px',
    backgroundColor: '#535353',
    borderRadius: '2px',
    cursor: 'pointer',
    position: 'relative'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1db954',
    borderRadius: '2px'
  }
};

// --- CONTEXT ---
const AuthContext = createContext();
const PlayerContext = createContext();

// --- PROVIDERS ---
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (email, password) => {
    // Mock login logic
    const foundUser = MOCK_DB.users.find(u => u.email === email && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

const PlayerProvider = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(new Audio());

  useEffect(() => {
    const audio = audioRef.current;
    
    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', () => setIsPlaying(false));

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', () => setIsPlaying(false));
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (currentTrack) {
      audio.src = currentTrack.url;
      audio.volume = volume;
      audio.play().then(() => setIsPlaying(true)).catch(e => console.error("Playback error:", e));
    }
  }, [currentTrack]);

  useEffect(() => {
    if (isPlaying) audioRef.current.play();
    else audioRef.current.pause();
  }, [isPlaying]);

  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const seek = (percentage) => {
    const audio = audioRef.current;
    if (audio.duration) {
      audio.currentTime = (percentage / 100) * audio.duration;
      setProgress(percentage);
    }
  };

  return (
    <PlayerContext.Provider value={{ currentTrack, setCurrentTrack, isPlaying, togglePlay, volume, setVolume, progress, seek }}>
      {children}
    </PlayerContext.Provider>
  );
};

// --- COMPONENTS ---

const Login = () => {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!login(email, password)) {
      setError('Invalid credentials. Try admin@test.com / password');
    }
  };

  return (
    <div style={styles.authContainer}>
      <form style={styles.authBox} onSubmit={handleSubmit}>
        <h2 style={{ textAlign: 'center', color: 'white', marginBottom: '20px' }}>Music App Login</h2>
        <input 
          style={styles.input} 
          type="email" 
          placeholder="Email" 
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input 
          style={styles.input} 
          type="password" 
          placeholder="Password" 
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        {error && <p style={{ color: '#ff5555', fontSize: '14px', textAlign: 'center' }}>{error}</p>}
        <button style={styles.button} type="submit">LOG IN</button>
        <div style={{ textAlign: 'center', color: '#b3b3b3', fontSize: '12px', marginTop: '10px' }}>
          Demo: admin@test.com / password
        </div>
      </form>
    </div>
  );
};

const PlayerBar = () => {
  const { currentTrack, isPlaying, togglePlay, volume, setVolume, progress, seek } = useContext(PlayerContext);
  
  if (!currentTrack) return <div style={{...styles.playerBar, justifyContent: 'center', color: '#b3b3b3'}}>Select a song to play</div>;

  return (
    <div style={styles.playerBar}>
      {/* Track Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '30%' }}>
        <img src={currentTrack.cover} alt="Cover" style={{ width: '56px', height: '56px', borderRadius: '4px' }} />
        <div style={{ overflow: 'hidden' }}>
          <div style={styles.cardTitle}>{currentTrack.title}</div>
          <div style={styles.cardSub}>{currentTrack.artist}</div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40%', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button style={styles.iconButton}><SkipBack size={20} /></button>
          <button onClick={togglePlay} style={{ ...styles.iconButton, backgroundColor: '#ffffff', color: 'black', borderRadius: '50%', padding: '8px' }}>
            {isPlaying ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" />}
          </button>
          <button style={styles.iconButton}><SkipForward size={20} /></button>
        </div>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', color: '#b3b3b3', fontSize: '12px' }}>
          <span>0:00</span>
          <div style={styles.progressBar} onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = ((e.clientX - rect.left) / rect.width) * 100;
            seek(percent);
          }}>
            <div style={{ ...styles.progressFill, width: `${progress}%` }}></div>
          </div>
          <span>3:45</span>
        </div>
      </div>

      {/* Volume */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: '30%', gap: '10px' }}>
        <Volume2 size={20} color="#b3b3b3" />
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={volume}
          onChange={(e) => setVolume(e.target.value)}
          style={{ width: '100px', cursor: 'pointer' }}
        />
      </div>
    </div>
  );
};

const Dashboard = ({ activeTab, setActiveTab }) => {
  const { user } = useContext(AuthContext);
  const { setCurrentTrack } = useContext(PlayerContext);
  const [data, setData] = useState([]);

  useEffect(() => {
    if (activeTab === 'music') setData(MOCK_DB.music);
    else if (activeTab === 'podcasts') setData(MOCK_DB.podcasts);
    else if (activeTab === 'search') setData([...MOCK_DB.music, ...MOCK_DB.podcasts]); // Simple mock search
  }, [activeTab]);

  return (
    <div style={styles.mainContent}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold' }}>
          {activeTab === 'music' && 'All Songs'}
          {activeTab === 'podcasts' && 'Podcasts'}
          {activeTab === 'search' && 'Search Library'}
          {activeTab === 'upload' && 'Admin Upload'}
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#535353', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={18} />
          </div>
          <span style={{ fontWeight: '600' }}>{user.username}</span>
        </div>
      </div>

      {activeTab === 'upload' ? (
         <div style={{ backgroundColor: '#181818', padding: '40px', borderRadius: '8px', maxWidth: '600px' }}>
            <h2>Upload New Track (Admin)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
              <input style={styles.input} placeholder="Track Title" />
              <input style={styles.input} placeholder="Artist Name" />
              <input style={styles.input} type="file" />
              <button style={{...styles.button, width: 'fit-content'}}>Upload to MongoDB</button>
            </div>
         </div>
      ) : (
        <div style={styles.cardGrid}>
          {data.map((item) => (
            <div key={item._id} style={styles.card} onClick={() => setCurrentTrack(item)}>
              <img src={item.cover} alt={item.title} style={styles.cardImage} />
              <div>
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardSub}>{item.artist}</p>
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                <button style={{ 
                  width: '40px', height: '40px', borderRadius: '50%', 
                  backgroundColor: '#1db954', border: 'none', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                }}>
                  <Play size={20} fill="black" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { logout, user } = useContext(AuthContext);

  const menuItems = [
    { id: 'music', icon: Music, label: 'Music Library' },
    { id: 'podcasts', icon: Mic, label: 'Podcasts' },
    { id: 'search', icon: Search, label: 'Search' },
  ];

  return (
    <div style={styles.sidebar}>
      <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '30px', height: '30px', backgroundColor: '#1db954', borderRadius: '50%' }}></div>
        MusicApp
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {menuItems.map((item) => (
          <div 
            key={item.id} 
            style={{ ...styles.navItem, color: activeTab === item.id ? '#ffffff' : '#b3b3b3' }}
            onClick={() => setActiveTab(item.id)}
          >
            <item.icon size={24} />
            {item.label}
          </div>
        ))}
      </nav>
      
      <div style={{ marginTop: '30px' }}>
         <div style={{ ...styles.navItem, color: '#b3b3b3', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px' }}>
            Playlists
         </div>
         <div style={{ ...styles.navItem, gap: '12px', marginTop: '10px' }}>
            <div style={{ background: '#b3b3b3', padding: '4px', borderRadius: '2px' }}><Plus size={12} color="black"/></div>
            Create Playlist
         </div>
      </div>

      <div style={{ marginTop: 'auto', borderTop: '1px solid #282828', paddingTop: '20px' }}>
        {user.role === 'admin' && (
           <div 
           style={{ ...styles.navItem, color: activeTab === 'upload' ? '#ffffff' : '#b3b3b3' }}
           onClick={() => setActiveTab('upload')}
         >
           <Upload size={24} />
           Admin Upload
         </div>
        )}
        <div style={{ ...styles.navItem }} onClick={logout}>
          <LogOut size={24} />
          Logout
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
export default function App() {
  const [activeTab, setActiveTab] = useState('music');

  return (
    <AuthProvider>
      <PlayerProvider>
        <MainLayout activeTab={activeTab} setActiveTab={setActiveTab} />
      </PlayerProvider>
    </AuthProvider>
  );
}

const MainLayout = ({ activeTab, setActiveTab }) => {
  const { user } = useContext(AuthContext);

  if (!user) return <Login />;

  return (
    <div style={styles.app}>
      <div style={styles.flexContainer}>
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      <PlayerBar />
    </div>
  );
};