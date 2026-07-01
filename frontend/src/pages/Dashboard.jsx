import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { useAuth } from '../hooks/useAuth';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const {
    tasks,
    loading,
    stats,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    deleteTask,
    isGuestMode,
  } = useTasks();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [activeEditTask, setActiveEditTask] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [activeDeleteTask, setActiveDeleteTask] = useState(null);

  const handleCreateClick = () => {
    setActiveEditTask(null);
    setIsTaskModalOpen(true);
  };

  const handleEditClick = (task) => {
    setActiveEditTask(task);
    setIsTaskModalOpen(true);
  };

  const handleDeleteClick = (task) => {
    setActiveDeleteTask(task);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (activeDeleteTask) {
      await deleteTask(activeDeleteTask._id);
      setIsDeleteModalOpen(false);
      setActiveDeleteTask(null);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  const getCompletionPercentage = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  return (
    <div className="dashboard">
      {isGuestMode && (
        <div className="guest-banner">
          <div className="guest-banner-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
          </div>
          <p className="guest-banner-text">
            You are using <strong>SmartTask</strong> in Guest Mode. Your tasks are stored in the browser cache.{' '}
            <Link to="/signup" className="guest-banner-link">Create an account</Link> or{' '}
            <Link to="/login" className="guest-banner-link">Log in</Link> to sync and save them permanently.
          </p>
        </div>
      )}

      <section className="dashboard-welcome">
        <div>
          <h2>Hello, {user?.name || 'Guest'}</h2>
          <p>Here is an overview of your active tasks and deliverables.</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateClick}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add New Task
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-total">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Tasks</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-completed">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{stats.completed} <small>({getCompletionPercentage()}%)</small></span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-pending">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Pending</span>
            <span className="stat-value">{stats.pending}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-high">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">High Priority</span>
            <span className="stat-value">{stats.highPriority}</span>
          </div>
        </div>
      </section>

      <section className="control-panel">
        <div className="search-wrapper">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery('')} aria-label="Clear search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>

        <div className="filters-and-sorting">
          <div className="filter-group">
            <span className="filter-label">Status</span>
            <div className="pill-group">
              {['All', 'Pending', 'In Progress', 'Completed'].map((status) => (
                <button
                  key={status}
                  className={`pill-btn ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-label">Priority</span>
            <div className="pill-group">
              {['All', 'Low', 'Medium', 'High'].map((priority) => (
                <button
                  key={priority}
                  className={`pill-btn ${priorityFilter === priority ? 'active' : ''}`}
                  onClick={() => setPriorityFilter(priority)}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group sort-group">
            <span className="filter-label">Sort by</span>
            <div className="sort-controls">
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="createdAt">Recently Created</option>
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority</option>
              </select>

              <button
                className="sort-order-btn"
                onClick={toggleSortOrder}
                title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                aria-label="Toggle sort order"
              >
                {sortOrder === 'asc' ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <polyline points="19 12 12 19 5 12"></polyline>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="19" x2="12" y2="5"></line>
                    <polyline points="5 12 12 5 19 12"></polyline>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <Loader />
      ) : tasks.length === 0 ? (
        <EmptyState
          title={searchQuery || statusFilter !== 'All' || priorityFilter !== 'All' ? "No matching tasks" : "Your workspace is empty"}
          message={searchQuery || statusFilter !== 'All' || priorityFilter !== 'All' 
            ? "We couldn't find any tasks matching your criteria. Try resetting filters." 
            : "Get started by adding a task to organize your workspace."}
          onCreateClick={searchQuery || statusFilter !== 'All' || priorityFilter !== 'All' ? null : handleCreateClick}
        />
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        task={activeEditTask}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        taskTitle={activeDeleteTask ? activeDeleteTask.title : ''}
      />
    </div>
  );
};

export default Dashboard;
