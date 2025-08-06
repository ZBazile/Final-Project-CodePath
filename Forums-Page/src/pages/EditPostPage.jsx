// src/pages/EditPostPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // Hooks for routing
import { supabase } from '../supabaseClient'; // Import Supabase client
import PostForm from '../components/PostForm'; // Reusable form component

function EditPostPage() {
  const { id } = useParams(); // Get the post ID from the URL (this will be a UUID string)
  const navigate = useNavigate(); // Hook for programmatic navigation
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect hook to fetch the post data when the component mounts or ID changes
  useEffect(() => {
    const fetchPost = async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id) // Query for the specific post by ID
        .single(); // Expecting only one row

      if (error) {
        console.error('Error fetching post for edit:', error.message);
        setError(error.message); // Set error state
      } else if (data) {
        setPost(data); // Set the fetched post data
      } else {
        setError("Post not found."); // If no data returned
      }
      setLoading(false); // End loading
    };

    if (id) { // Only fetch if an ID is available
      fetchPost();
    } else {
      setLoading(false);
      setError("No post ID provided."); // Handle case where ID is missing from URL
    }
  }, [id]); 

  // Handler for updating the post
  const handleUpdatePost = async (postData) => {
    const { data, error } = await supabase
      .from('posts')
      .update(postData) 
      .eq('id', id); // Specify which post to update by its ID

    if (error) {
      console.error('Error updating post:', error.message);
      alert('Failed to update post: ' + error.message); 
    } else {
      console.log('Post updated successfully:', data);
      alert('Post updated successfully!');
      navigate(`/posts/${id}`); 
    }
  };

  
  if (loading) return <p>Loading post for editing...</p>;
  if (error) return <p>Error: {error}</p>;
  // If post is null after loading and no error, it means post wasn't found
  if (!post) return <p>Post not found.</p>;

  return (
    <div>
      <h2>Edit Your Guitar Post</h2>
      
      <PostForm
        initialData={post} // Pass the fetched post data to pre-fill the form
        onSubmit={handleUpdatePost} // Pass the update handler
        buttonText="Update Post" // Text for the submit button
      />
     
    </div>
  );
}

export default EditPostPage;