// src/pages/CreatePostPage.jsx
import React from 'react';
import { supabase } from '../supabaseClient'; // Import Supabase client
import { useNavigate } from 'react-router-dom'; // Hook for programmatic navigation
import PostForm from '../components/PostForm'; // Reusable form component

function CreatePostPage() {
  const navigate = useNavigate(); // Initialize navigate hook

  // Handler for creating a new post
  const handleCreatePost = async (postData) => {
    // Insert the new post data into the 'posts' table
    const { data, error } = await supabase
      .from('posts')
      .insert([postData]); // postData includes title, content, image_url

    if (error) {
      console.error('Error creating post:', error.message);
      alert('Failed to create post: ' + error.message); // Show error to user
    } else {
      console.log('Post created successfully:', data);
      alert('Post created successfully!'); // Confirm success
      navigate('/'); // Redirect to the home page after successful creation
    }
  };

  return (
    <div>
      <h2>Create a New Guitar Post</h2>
      {/* Render the PostForm component, passing the submission handler and button text */}
      <PostForm onSubmit={handleCreatePost} buttonText="Create Post" />
    </div>
  );
}

export default CreatePostPage;
