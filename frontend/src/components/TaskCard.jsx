import React from 'react';
import { formatDate, isOverdue } from '../utils/dateHelpers';
import '../styles/TaskCard.css';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const { title, description, status, priority, dueDate } = task;

  const overdue = isOverdue(dueDate) && status !== 'Completed';

  const getPriorityClass = () => {
    switch (priority) {
      case 'High':
        return 'badge-priority-high';
      case 'Medium':
        return 'badge-priority-medium';
      case 'Low':
        return 'badge-priority-low';
      default:
        return '';
    }
  };

  const getStatusClass = () => {
    switch (status) {
      case 'Completed':
        return 'badge-status-completed';
      case 'In Progress':
        return 'badge-status-progress';
      case 'Pending':
      default:
        return 'badge-status-pending';
    }
  };

  return (
    <div className={`task-card ${status === 'Completed' ? 'task-completed' : ''}`}>
      <div className="task-card-header">
        <span className={`badge badge-priority ${getPriorityClass()}`}>{priority}</span>
        <span className={`badge badge-status ${getStatusClass()}`}>{status}</span>
      </div>

      <h3 className="task-card-title">{title}</h3>
      
      {description && <p className="task-card-desc">{description}</p>}

      <div className="task-card-footer">
        <div className={`task-due-date ${overdue ? 'overdue' : ''}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span className="due-date-text">
            {overdue ? 'Overdue: ' : ''}{formatDate(dueDate)}
          </span>
        </div>

        <div className="task-card-actions">
          <button className="icon-btn" onClick={() => onEdit(task)} aria-label="Edit task">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          
          <button className="icon-btn icon-btn-danger" onClick={() => onDelete(task)} aria-label="Delete task">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
