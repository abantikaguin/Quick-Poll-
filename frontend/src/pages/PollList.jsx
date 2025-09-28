import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { FiBarChart, FiClock, FiUsers, FiEye } from 'react-icons/fi'

export default function PollList({ socket }){
  const [polls, setPolls] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(()=>{
    const run = async () => {
      try {
        setIsLoading(true)
        const { data, error } = await api.get('/polls')
        if (error) {
          setError(error.message || 'Failed to load polls')
        } else {
          setPolls(data || [])
        }
      } catch (e) {
        setError('Failed to load polls')
      } finally {
        setIsLoading(false)
      }
    }
    run()
  }, [])

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your polls...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Polls</h1>
        <p className="text-gray-600">Manage and view all your created polls</p>
      </div>

      {error && (
        <div className="alert alert-error mb-6">
          {error}
        </div>
      )}

      {polls.length === 0 ? (
        <div className="card text-center py-12">
          <FiBarChart className="text-6xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No polls yet</h3>
          <p className="text-gray-500 mb-6">Create your first poll to get started</p>
          <Link to="/create" className="btn btn-primary">
            Create Your First Poll
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {polls.map(poll => (
            <div key={poll._id} className="card hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-semibold text-gray-900 line-clamp-2">{poll.question}</h3>
                <div className="flex items-center space-x-1 ml-2">
                  <FiEye className="text-gray-400" />
                  <span className="text-xs text-gray-500">{poll.isPublic ? 'Public' : 'Private'}</span>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="text-sm text-gray-600">
                  <FiClock className="inline mr-1" />
                  Created {new Date(poll.createdAt).toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-600">
                  <FiUsers className="inline mr-1" />
                  {poll.options.length} options
                </div>
              </div>

              <div className="flex space-x-2">
                <Link 
                  to={`/poll/${poll._id}`}
                  className="btn btn-primary btn-sm flex-1"
                >
                  View Poll
                </Link>
                <button
                  onClick={() => {
                    const pollUrl = `${window.location.origin}/poll/${poll._id}`;
                    navigator.clipboard.writeText(pollUrl);
                    // You could add a toast notification here
                  }}
                  className="btn btn-outline btn-sm"
                  title="Copy poll link"
                >
                  <FiEye />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
