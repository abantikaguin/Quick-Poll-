import React from 'react'
import { FiCheck } from 'react-icons/fi'

export default function ResultBar({ label, value, total, isSelected = false }){
  const pct = total > 0 ? Math.round((value/total)*100) : 0
  
  return (
    <div className={`result-item ${isSelected ? 'selected' : ''}`}>
      <div className="result-label">
        <span className="flex items-center">
          {label}
          {isSelected && <FiCheck className="ml-2 text-primary" />}
        </span>
        <span className="text-sm font-medium">
          {pct}% ({value} vote{value !== 1 ? 's' : ''})
        </span>
      </div>
      <div className="result-bar-container">
        <div 
          className="result-bar"
          style={{ width: pct + '%' }}
        ></div>
      </div>
    </div>
  )
}
