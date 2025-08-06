
import React from 'react';
import { Link } from 'react-router-dom'; // For linking to the individual post detail page

function PostCard({ post }) {
 
  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const postDate = new Date(timestamp);
    const diffInSeconds = Math.floor((now - postDate) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds} seconds ago`;
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    } else if (diffInSeconds < 2592000) { // Approx 30 days
      return `${Math.floor(diffInSeconds / 86400)} days ago`;
    } else {
      //  older post just show the date
      return postDate.toLocaleDateString();
    }
  };

  return (
    // Link component makes the entire card clickable to navigate to the post's detail page
    <Link to={`/posts/${post.id}`} className="post-card-link">
      <div className="post-card">
    
        <p className="post-meta">Posted {formatTimeAgo(post.created_at)}</p>
        
        <h3>{post.title}</h3>
        
        <p className="upvotes">{post.upvotes} upvotes</p>
      </div>
    </Link>
  );
}

export default PostCard;