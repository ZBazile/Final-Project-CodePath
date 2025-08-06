// src/components/PostForm.jsx
import React, { useState, useEffect } from 'react';

// PostForm component is used for both creating and editing posts
function PostForm({ initialData = {}, onSubmit, buttonText }) {
  // State variables for form fields, initialized with initialData (for editing) or empty strings
  const [title, setTitle] = useState(initialData.title || '');
  const [content, setContent] = useState(initialData.content || '');
  const [imageUrl, setImageUrl] = useState(initialData.image_url || '');

  // useEffect to update form fields if initialData changes (e.g., when switching posts in edit mode)
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setContent(initialData.content || '');
      setImageUrl(initialData.image_url || '');
    }
  }, [initialData]); // Dependency array: re-run effect if initialData object changes

  // Handler for form submission
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default browser form submission behavior
    // Call the onSubmit prop with the current form data
    onSubmit({ title, content, image_url: imageUrl });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="title">Post Title:</label>
        <input
          type="text"
          id="title"
          value={title} // <-- This controls the input's displayed value
          onChange={(e) => setTitle(e.target.value)} // <-- This updates the 'title' state
          required // Make title a required field
        />
      </div>

      <div className="form-group">
        <label htmlFor="content">Content (Optional):</label>
        <textarea
          id="content"
          value={content} // <-- This controls the textarea's displayed value
          onChange={(e) => setContent(e.target.value)} // <-- This updates the 'content' state
          placeholder="Share your review, ask a question, or describe your guitar model..."
        />
      </div>

      <div className="form-group">
        <label htmlFor="imageUrl">Image URL (Optional):</label>
        <input
          type="url"
          id="imageUrl"
          value={imageUrl} // <-- This controls the input's displayed value
          onChange={(e) => setImageUrl(e.target.value)} // <-- This updates the 'imageUrl' state
          placeholder="e.g., https://example.com/my-guitar.jpg"
        />
      </div>

      {/* Submit button with dynamic text */}
      <button type="submit">{buttonText}</button>
    </form>
  );
}

export default PostForm;