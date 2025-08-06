
import React from 'react';

import { Routes, Route, Link } from 'react-router-dom';

// Import page components
import HomePage from './pages/HomePage';
import CreatePostPage from './pages/CreatePostPage';
import PostDetailPage from './pages/PostDetailPage.jsx';
import EditPostPage from './pages/EditPostPage';

function App() {
  return (
    <>
      
      <header>
        <h1>Guitar Forum</h1>
        <nav>
          <ul>
            
            <li><Link to="/">Home</Link></li>
            <li><Link to="/create">Create Post</Link></li>
          </ul>
        </nav>
      </header>

      
      <main className="page-container">
        {/* Define application routes */}
        <Routes>
          <Route path="/" element={<HomePage />} /> {/* Home page route */}
          <Route path="/create" element={<CreatePostPage />} /> {/* Create post page route */}
        
          <Route path="/posts/:id" element={<PostDetailPage />} />
        
          <Route path="/edit/:id" element={<EditPostPage />} />
        </Routes>
      </main>

      {/* Footer section */}
      <footer>
        <p>&copy; 2025 Guitar Forum</p>
      </footer>
    </>
  );
}

export default App;