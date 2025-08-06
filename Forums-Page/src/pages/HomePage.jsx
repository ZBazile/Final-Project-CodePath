
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient'; 
import { Link } from 'react-router-dom'; 
import PostCard from '../components/PostCard'; 
import guitarHeroImage from '../assets/guitar-hero.png'; // Import your image
function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('created_at'); // State for sorting: 'created_at' (newest) or 'upvotes' (most popular)
  const [searchTerm, setSearchTerm] = useState(''); // State for search input

  // Function to fetch posts from Supabase based on current sort and search criteria
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true); // Set loading to true when fetching starts
      setError(null); // Clear any previous errors

      let query = supabase.from('posts').select('*'); // Base query to select all posts

      // Apply sorting based on sortBy state
      if (sortBy === 'created_at') {
        query = query.order('created_at', { ascending: false }); 
      } else if (sortBy === 'upvotes') {
        query = query.order('upvotes', { ascending: false }); 
      }

      // Apply searching if searchTerm is not empty
      if (searchTerm) {
        
        query = query.ilike('title', `%${searchTerm}%`);
      }

      const { data, error } = await query; 

      if (error) {
        console.error('Error fetching posts:', error.message);
        setError(error.message); // Set error state if query fails
      } else {
        setPosts(data); // Update posts state with fetched data
      }
      setLoading(false); 
    };

    fetchPosts(); // Call fetchPosts on component mount and when dependencies change

    // Set up real-time listener for posts table changes (INSERT, UPDATE, DELETE)

    const subscription = supabase
      .channel('public:posts') 
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, payload => {
       
        fetchPosts();
      })
      .subscribe(); 

    
    return () => {
      supabase.removeChannel(subscription);
    };

  }, [sortBy, searchTerm]); 

  // Display loading message while data is being fetched
  if (loading) return <p>Loading posts...</p>;
  // Display error message if fetching failed
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <h2>Latest Guitar Discussions</h2>
       
      <p style={{ textAlign: 'center', margin: '20px auto', maxWidth: '400px', lineHeight: '1.6' }}>
      Welcome to the ultimate hub for guitar enthusiasts! Share your reviews, ask burning questions, and connect with fellow musicians.
       </p>
       
     <img
      src={guitarHeroImage}
      alt="Guitar Hero"
      style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '20px auto', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.3)' }}
     />

      
      <div className="home-controls">
        <div className="sort-buttons">
          <button
            onClick={() => setSortBy('created_at')} // Sort by creation time
            className={sortBy === 'created_at' ? 'active' : ''} // Apply 'active' class if current sort
          >
            Newest
          </button>
          <button
            onClick={() => setSortBy('upvotes')} // Sort by upvotes
            className={sortBy === 'upvotes' ? 'active' : ''} 
          >
            Most Popular
          </button>
        </div>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} // Update searchTerm on input change
          />
        </div>
      </div>

      
      {posts.length === 0 ? (
        <div>
          <p>No posts found. Be the first to create one!</p>
          <Link to="/create"><button>Create Your First Post</button></Link>
        </div>
      ) : (
        <div className="post-list">
          {/* Map through the posts array and render a PostCard for each */}
          {posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

export default HomePage;
