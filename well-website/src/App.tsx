import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { ArtistPage } from './artists/ArtistPage'
import { ArtistsPage } from './artists/ArtistsPage'
import { Radio } from './radio/Radio.tsx'

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link> <Link to="/artists">Artists</Link>
      </nav>

      <Routes>
        <Route path="/" element={<h1>The Well Collective</h1>} />
        <Route path="/artists" element={<ArtistsPage />} />
        <Route path="/artists/:slug" element={<ArtistPage />} />
      </Routes>

      {/* Outside <Routes>, so it stays put when the page changes */}
      <Radio />
    </BrowserRouter>
  )
}

export default App