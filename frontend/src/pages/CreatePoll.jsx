import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiTrash2, FiLink, FiCopy, FiCheckCircle } from 'react-icons/fi';
import { api, setAuthToken } from '../api';

export default function CreatePoll() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [isPublic, setIsPublic] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pollLink, setPollLink] = useState('');

  const addOption = (e) => {
    e.preventDefault();
    if (options.length < 10) {
      setOptions([...options, '']);
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      const newOptions = [...options];
      newOptions.splice(index, 1);
      setOptions(newOptions);
    }
  };

  const updateOption = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pollLink);
    // You might want to add a toast notification here
  };

  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem('jwt');
    if (!token) {
      navigate('/');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    // Validate form
    if (!question.trim()) {
      setError('Please enter a question');
      return;
    }

    const validOptions = options.filter(opt => opt.trim() !== '');
    if (validOptions.length < 2) {
      setError('Please enter at least 2 options');
      return;
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await api.post('/polls', { 
        question: question.trim(), 
        options: validOptions.map(opt => opt.trim()),
        isPublic 
      });
      
      if (error) {
        throw new Error(error.message || 'Failed to create poll');
      }
      
      if (data && data._id) {
        const link = `${window.location.origin}/poll/${data._id}`;
        setPollLink(link);
        setSuccess('Poll created successfully!');
        
        // Clear form after successful submission
        setQuestion('');
        setOptions(['', '']);
        
        // Auto-navigate to the poll after a short delay
        setTimeout(() => {
          navigate(`/poll/${data._id}`);
        }, 2000);
      }
      
    } catch (err) {
      console.error('Error creating poll:', err);
      setError(err.message || 'Failed to create poll. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl py-8 px-4">
      <div className="card">
        <div className="card-header">
          <h1 className="text-2xl font-bold text-gray-800">Create a New Poll</h1>
          <p className="text-gray-600">Ask a question and add options for people to vote on</p>
        </div>
        
        {error && (
          <div className="alert alert-error mb-6">
            {error}
          </div>
        )}
        
        {success && (
          <div className="alert alert-success mb-6">
            <div className="flex items-center">
              <FiCheckCircle className="mr-2" />
              <span>{success}</span>
            </div>
            {pollLink && (
              <div className="mt-2 bg-white bg-opacity-20 p-2 rounded flex items-center">
                <FiLink className="mr-2" />
                <span className="truncate flex-1">{pollLink}</span>
                <button 
                  onClick={copyToClipboard}
                  className="ml-2 p-1 hover:bg-white hover:bg-opacity-20 rounded"
                  title="Copy link"
                >
                  <FiCopy />
                </button>
              </div>
            )}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="form-group">
            <label htmlFor="question" className="form-label">
              Question
            </label>
            <input
              id="question"
              type="text"
              className="form-input"
              placeholder="What's your question?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>
          
          <div className="space-y-3">
            <label className="form-label">Options</label>
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  className="form-input flex-1"
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  disabled={isLoading}
                  required={index < 2}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="btn btn-outline btn-sm text-red-500 hover:bg-red-50"
                    disabled={isLoading}
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>
            ))}
            
            {options.length < 10 && (
              <button
                type="button"
                onClick={addOption}
                className="btn btn-outline btn-sm mt-2"
                disabled={isLoading}
              >
                <FiPlus className="mr-1" /> Add Option
              </button>
            )}
          </div>
          
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
                disabled={isLoading}
              />
              <span className="text-sm text-gray-700">Make this poll public</span>
            </label>
            
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || !question.trim() || options.filter(opt => opt.trim() !== '').length < 2}
            >
              {isLoading ? 'Creating...' : 'Create Poll'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
