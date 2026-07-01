import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import API from '../services/api';
import { AuthContext } from './AuthContext';

export const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prevToasts) => [...prevToasts, { id, message, type }]);
    
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
  }, []);

  const getGuestTasksFromStorage = useCallback(() => {
    const raw = localStorage.getItem('guest_tasks');
    return raw ? JSON.parse(raw) : [];
  }, []);

  const getFilteredAndSortedGuestTasks = useCallback((rawTasks) => {
    let filtered = [...rawTasks];
    
    if (statusFilter && statusFilter !== 'All') {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }
    
    if (priorityFilter && priorityFilter !== 'All') {
      filtered = filtered.filter((t) => t.priority === priorityFilter);
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((t) => t.title.toLowerCase().includes(q));
    }
    
    filtered.sort((a, b) => {
      let valA, valB;
      if (sortBy === 'priority') {
        const priorityWeight = { High: 3, Medium: 2, Low: 1 };
        valA = priorityWeight[a.priority] || 0;
        valB = priorityWeight[b.priority] || 0;
      } else if (sortBy === 'dueDate') {
        valA = a.dueDate ? new Date(a.dueDate).getTime() : 0;
        valB = b.dueDate ? new Date(b.dueDate).getTime() : 0;
      } else {
        valA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        valB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      }
      
      if (valA < valB) return sortOrder === 'desc' ? 1 : -1;
      if (valA > valB) return sortOrder === 'desc' ? -1 : 1;
      return 0;
    });
    
    return filtered;
  }, [statusFilter, priorityFilter, searchQuery, sortBy, sortOrder]);

  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated) {
      const guestTasks = getGuestTasksFromStorage();
      setTasks(getFilteredAndSortedGuestTasks(guestTasks));
      return;
    }
    setLoading(true);
    try {
      const params = {
        status: statusFilter,
        priority: priorityFilter,
        search: searchQuery,
        sortBy,
        sortOrder,
      };
      
      const { data } = await API.get('/tasks', { params });
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks', error);
      addToast(error.response?.data?.message || 'Error loading tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, statusFilter, priorityFilter, searchQuery, sortBy, sortOrder, addToast, getGuestTasksFromStorage, getFilteredAndSortedGuestTasks]);

  const syncGuestTasksToServer = useCallback(async () => {
    const guestTasks = getGuestTasksFromStorage();
    if (guestTasks.length === 0) return { success: true };

    try {
      const tasksToSync = guestTasks.map(({ _id, createdAt, ...rest }) => rest);
      await API.post('/tasks/sync', { tasks: tasksToSync });
      localStorage.removeItem('guest_tasks');
      addToast('Synced your offline guest tasks to your account!', 'success');
      return { success: true };
    } catch (error) {
      console.error('Error syncing tasks', error);
      addToast('Failed to sync some offline guest tasks.', 'warning');
      return { success: false, error: error.message };
    }
  }, [addToast, getGuestTasksFromStorage]);

  useEffect(() => {
    const handleInitOrSync = async () => {
      if (isAuthenticated) {
        const guestTasks = getGuestTasksFromStorage();
        if (guestTasks.length > 0) {
          await syncGuestTasksToServer();
        }
      }
      fetchTasks();
    };

    handleInitOrSync();
  }, [isAuthenticated, statusFilter, priorityFilter, searchQuery, sortBy, sortOrder, syncGuestTasksToServer, fetchTasks, getGuestTasksFromStorage]);

  const createTask = async (taskData) => {
    if (!isAuthenticated) {
      const newTask = {
        _id: 'guest_' + Date.now() + Math.random().toString(36).substr(2, 9),
        ...taskData,
        createdAt: new Date().toISOString(),
      };
      const guestTasks = getGuestTasksFromStorage();
      const updated = [newTask, ...guestTasks];
      localStorage.setItem('guest_tasks', JSON.stringify(updated));
      addToast('Task created (Guest Mode)', 'success');
      fetchTasks();
      return { success: true };
    }

    try {
      const { data } = await API.post('/tasks', taskData);
      setTasks((prevTasks) => [data, ...prevTasks]);
      addToast('Task created successfully!', 'success');
      fetchTasks();
      return { success: true };
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to create task';
      addToast(msg, 'error');
      return { success: false, error: msg };
    }
  };

  const updateTask = async (id, taskData) => {
    if (!isAuthenticated) {
      const guestTasks = getGuestTasksFromStorage();
      const updated = guestTasks.map((t) => (t._id === id ? { ...t, ...taskData } : t));
      localStorage.setItem('guest_tasks', JSON.stringify(updated));
      addToast('Task updated (Guest Mode)', 'success');
      fetchTasks();
      return { success: true };
    }

    try {
      const { data } = await API.put(`/tasks/${id}`, taskData);
      setTasks((prevTasks) => prevTasks.map((t) => (t._id === id ? data : t)));
      addToast('Task updated successfully!', 'success');
      fetchTasks();
      return { success: true };
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to update task';
      addToast(msg, 'error');
      return { success: false, error: msg };
    }
  };

  const deleteTask = async (id) => {
    if (!isAuthenticated) {
      const guestTasks = getGuestTasksFromStorage();
      const updated = guestTasks.filter((t) => t._id !== id);
      localStorage.setItem('guest_tasks', JSON.stringify(updated));
      addToast('Task deleted (Guest Mode)', 'success');
      fetchTasks();
      return { success: true };
    }

    try {
      await API.delete(`/tasks/${id}`);
      setTasks((prevTasks) => prevTasks.filter((t) => t._id !== id));
      addToast('Task deleted successfully!', 'success');
      return { success: true };
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to delete task';
      addToast(msg, 'error');
      return { success: false, error: msg };
    }
  };

  const getStats = () => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const highPriority = tasks.filter((t) => t.priority === 'High' && t.status !== 'Completed').length;
    return { total, completed, pending, highPriority };
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        toasts,
        addToast,
        removeToast,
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
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        stats: getStats(),
        isGuestMode: !isAuthenticated,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};
