// src/pages/PostDetailPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom'; // Hooks for routing
import { supabase } from '../supabaseClient'; // Import Supabase client

function PostDetailPage() {
  const { id } = useParams(); // Get the post ID from the URL (this will be a UUID string)
  const navigate = useNavigate(); // Hook for programmatic navigation
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper function to format the time difference from now for display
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
      return postDate.toLocaleDateString(); // Fallback for older posts
    }
  };

  // Function to fetch post details and its comments
  const fetchPostAndComments = async () => {
    setLoading(true); // Start loading
    setError(null); // Clear previous errors

    // Fetch the single post by its ID
    const { data: postData, error: postError } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id) // Use .eq() to match the ID
      .single(); // Expecting only one row

    if (postError) {
      console.error('Error fetching post:', postError.message);
      setError(postError.message);
      setLoading(false);
      return; // Stop if post fetch fails
    }
    setPost(postData); // Set the fetched post data

    // Fetch comments associated with this post ID
    const { data: commentsData, error: commentsError } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', id) // Match comments by the post_id foreign key
      .order('created_at', { ascending: true }); // Order comments from oldest to newest

    if (commentsError) {
      console.error('Error fetching comments:', commentsError.message);
      setError(commentsError.message);
    } else {
      setComments(commentsData); // Set the fetched comments
    }
    setLoading(false); // End loading
  };

  // useEffect hook to fetch data and set up real-time listeners on component mount or ID change
  useEffect(() => {
    if (id) { // Only fetch if an ID is available in the URL
      fetchPostAndComments();

      // Real-time listener for comments on this specific post
      // This updates comments automatically when new ones are added or existing ones deleted
      const commentsSubscription = supabase
        .channel(`post_comments:${id}`) // Unique channel name for this post's comments
        .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `post_id=eq.${id}` }, payload => {
          if (payload.eventType === 'INSERT') {
            setComments(prevComments => [...prevComments, payload.new]); // Add new comment to state
          } else if (payload.eventType === 'DELETE') {
            setComments(prevComments => prevComments.filter(comment => comment.id !== payload.old.id)); // Remove deleted comment from state
          }
        })
        .subscribe(); // Subscribe to the channel

      // Real-time listener for upvotes on this specific post
      // This updates the upvote count automatically if it changes in the DB
      const postSubscription = supabase
        .channel(`post_upvotes:${id}`) // Unique channel name for this post's upvotes
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'posts', filter: `id=eq.${id}` }, payload => {
          if (payload.eventType === 'UPDATE') {
            setPost(payload.new); // Update the post state with the new data (including upvotes)
          }
        })
        .subscribe();

      // Cleanup function: unsubscribe from real-time channels when the component unmounts
      return () => {
        supabase.removeChannel(commentsSubscription);
        supabase.removeChannel(postSubscription);
      };
    }
  }, [id]); // Dependency array: re-run this effect if the ID in the URL changes

  // Handler for upvoting a post
  const handleUpvote = async () => {
    if (!post) return; // Do nothing if post data isn't loaded yet
    const { data, error } = await supabase
      .from('posts')
      .update({ upvotes: post.upvotes + 1 }) // Increment upvotes by 1
      .eq('id', post.id); // Update the specific post

    if (error) {
      console.error('Error upvoting post:', error.message);
      alert('Failed to upvote post: ' + error.message);
    } else {
      console.log('Post upvoted!');
      // The real-time listener will automatically update the 'post' state,
      // so no need to manually call setPost here.
    }
  };

  // Handler for adding a new comment
  const handleAddComment = async (e) => {
    e.preventDefault(); // Prevent default form submission
    if (!newComment.trim()) return; // Don't add empty comments

    const { data, error } = await supabase
      .from('comments')
      .insert([{ post_id: id, comment_text: newComment.trim() }]); // Insert new comment

    if (error) {
      console.error('Error adding comment:', error.message);
      alert('Failed to add comment: ' + error.message);
    } else {
      console.log('Comment added:', data);
      setNewComment(''); // Clear the comment input field
      // The real-time listener will automatically update the 'comments' state.
    }
  };

  // Handler for deleting the current post
  const handleDeletePost = async () => {
    // Confirm deletion with the user
    if (confirm('Are you sure you want to delete this post and all its comments? This action cannot be undone.')) {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', id); // Delete the specific post by ID

      if (error) {
        console.error('Error deleting post:', error.message);
        alert('Failed to delete post: ' + error.message);
      } else {
        alert('Post deleted successfully!');
        navigate('/'); // Redirect to the home page after successful deletion
      }
    }
  };

  // Conditional rendering for loading, error, or no post found states
  if (loading) return <p>Loading post details...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!post) return <p>Post not found.</p>;

  return (
    <div>
      {/* Main post content section */}
      <div className="post-detail-content">
        <h2>{post.title}</h2>
        <p className="meta-info">Posted {formatTimeAgo(post.created_at)}</p>

        
        {post.image_url && (
          <img
            src={post.image_url}
            alt={post.title}
            // Fallback image if the provided URL fails to load
            onError={(e) => {
              e.target.onerror = null; 
              e.target.src = "https://placehold.co/600x400/3a3a3a/e0e0e0?text=Image+Not+Found";
            }}
          />
        )}

        {/* Display content*/}
        {post.content && <p className="post-text">{post.content}</p>}

        {/* Upvote section */}
        <div className="upvote-section">
          <button onClick={handleUpvote}>👍 Upvote</button>
          <span className="upvote-count">{post.upvotes} upvotes</span>
        </div>

        {/* Edit and Delete buttons */}
        <div className="post-actions">
          <Link to={`/edit/${post.id}`}>
            <button>Edit Post</button>
          </Link>
          <button onClick={handleDeletePost} className="delete-button">Delete Post</button>
        </div>
      </div>

      {/* Comments section */}
      <div className="comments-section">
        <h3>Comments</h3>
        {/* Form to add a new comment */}
        <form onSubmit={handleAddComment} className="comment-form">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Leave a comment..."
            required
          />
          <button type="submit">Add Comment</button>
        </form>

        {/* List of existing comments */}
        <div className="comment-list">
          {comments.length === 0 ? (
            <p>No comments yet. Be the first to leave one!</p>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="comment-item">
                <p>{comment.comment_text}</p>
                <p className="comment-meta">Commented {formatTimeAgo(comment.created_at)}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default PostDetailPage;