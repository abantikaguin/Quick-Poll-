import React, { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api, getAnonId } from '../api'
import ResultBar from '../components/ResultBar'
import { FiArrowLeft, FiCheckCircle, FiUsers, FiClock } from 'react-icons/fi'

export default function PollVote({ socket }){
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(-1)
  const [isLoading, setIsLoading] = useState(true)
  const [isVoting, setIsVoting] = useState(false)
  const [hasVoted, setHasVoted] = useState(false)
  const anonId = useMemo(()=>getAnonId(), [])

  const load = async () => {
    try {
      setIsLoading(true)
      setError('')
      const { data, error } = await api.get(`/polls/${id}`)
      if (error) {
        setError(error.message || 'Failed to load poll')
      } else {
        setData(data)
        setError('')
      }
    } catch (e) {
      console.error('Error loading poll:', e)
      if (e.message?.includes('Network Error') || e.code === 'ERR_NETWORK') {
        setError('Network error. Please check your connection and make sure the backend server is running.')
      } else {
        setError('Failed to load poll. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(()=>{ load() }, [id])

  useEffect(()=>{
    socket.emit('joinPoll', id)
    const onUpdate = (msg) => { if (msg.pollId === id) load() }
    socket.on('pollUpdated', onUpdate)
    return () => socket.off('pollUpdated', onUpdate)
  }, [socket, id])

  const vote = async () => {
    setError('')
    setIsVoting(true)
    try {
      const { error } = await api.post(`/polls/${id}/vote`, { optionIndex: selected }, { 
        headers: { 'x-anon-id': anonId } 
      })
      if (error) {
        if (error.message.includes('already voted')) {
          setHasVoted(true)
        }
        setError(error.message || 'Failed to vote')
      } else {
        setHasVoted(true)
        await load()
      }
    } catch (e) {
      setError('Failed to vote')
    } finally {
      setIsVoting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl py-8 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading poll...</p>
        </div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="container mx-auto max-w-2xl py-8 px-4">
        <div className="card text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {error.includes('Network error') ? 'Connection Error' : 'Poll Not Found'}
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex gap-4 justify-center">
            <button onClick={load} className="btn btn-primary">
              Retry
            </button>
            <button onClick={() => navigate(-1)} className="btn btn-outline">
              <FiArrowLeft className="mr-2" /> Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  const { poll, counts, total } = data

  return (
    <div className="container mx-auto max-w-2xl py-8 px-4">
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm mb-4">
          <FiArrowLeft className="mr-2" /> Back
        </button>
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
          <FiUsers className="text-primary" />
          <span>{total} votes</span>
          <FiClock className="text-primary ml-4" />
          <span>Created {new Date(poll.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="card">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{poll.question}</h1>
        
        {error && (
          <div className="alert alert-error mb-6">
            {error}
          </div>
        )}

        {!hasVoted ? (
          <div className="space-y-4 mb-8">
            <h3 className="text-lg font-semibold text-gray-700">Select your answer:</h3>
            <div className="space-y-3">
              {poll.options.map((option, idx) => (
                <label key={idx} className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary-light cursor-pointer transition-colors">
                  <input 
                    type="radio" 
                    name="option" 
                    value={idx}
                    checked={selected === idx} 
                    onChange={() => setSelected(idx)}
                    className="mr-3 text-primary focus:ring-primary"
                  />
                  <span className="text-gray-900">
                    {typeof option === 'string' ? option : 
                     typeof option === 'object' && option?.text ? option.text : 
                     JSON.stringify(option) || 'Invalid option'}
                  </span>
                </label>
              ))}
            </div>
            
            <button 
              onClick={vote}
              disabled={selected < 0 || isVoting}
              className="btn btn-primary w-full"
            >
              {isVoting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Voting...
                </>
              ) : (
                'Submit Vote'
              )}
            </button>
          </div>
        ) : (
          <div className="text-center mb-8">
            <FiCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Thank you for voting!</h3>
            <p className="text-gray-600">Your vote has been recorded.</p>
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Results</h3>
          <div className="space-y-4">
            {poll.options.map((option, idx) => (
              <ResultBar 
                key={idx} 
                label={
                  typeof option === 'string' ? option : 
                  typeof option === 'object' && option?.text ? option.text : 
                  JSON.stringify(option) || 'Invalid option'
                } 
                value={counts[idx] || 0} 
                total={total}
                isSelected={selected === idx}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
