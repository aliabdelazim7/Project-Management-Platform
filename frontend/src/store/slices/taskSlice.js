import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async thunks for API calls
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (_, { rejectWithValue }) => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/tasks');
      if (!response.ok) throw new Error('Failed to fetch tasks');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createTask = createAsyncThunk(
  'tasks/createTask',
  async (taskData, { rejectWithValue }) => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      if (!response.ok) throw new Error('Failed to create task');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async ({ id, taskData }, { rejectWithValue }) => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      if (!response.ok) throw new Error('Failed to update task');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async (id, { rejectWithValue }) => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete task');
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateTaskStatus = createAsyncThunk(
  'tasks/updateTaskStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/tasks/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error('Failed to update task status');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const assignTask = createAsyncThunk(
  'tasks/assignTask',
  async ({ id, assigneeId }, { rejectWithValue }) => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/tasks/${id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assigneeId })
      });
      if (!response.ok) throw new Error('Failed to assign task');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  tasks: [],
  currentTask: null,
  loading: false,
  error: null,
  filters: {
    status: 'all',
    priority: 'all',
    assignee: 'all',
    projectId: 'all',
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  kanbanColumns: {
    todo: [],
    'in-progress': [],
    review: [],
    done: []
  }
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentTask: (state, action) => {
      state.currentTask = action.payload;
    },
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        status: 'all',
        priority: 'all',
        assignee: 'all',
        projectId: 'all',
        search: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
      };
    },
    addTask: (state, action) => {
      state.tasks.unshift(action.payload);
      // Update kanban columns
      const status = action.payload.status;
      if (state.kanbanColumns[status]) {
        state.kanbanColumns[status].unshift(action.payload);
      }
    },
    updateTaskInState: (state, action) => {
      const index = state.tasks.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        const oldStatus = state.tasks[index].status;
        const newStatus = action.payload.status;
        
        // Remove from old kanban column
        if (state.kanbanColumns[oldStatus]) {
          state.kanbanColumns[oldStatus] = state.kanbanColumns[oldStatus].filter(
            t => t.id !== action.payload.id
          );
        }
        
        // Add to new kanban column
        if (state.kanbanColumns[newStatus]) {
          state.kanbanColumns[newStatus].unshift(action.payload);
        }
        
        // Update tasks array
        state.tasks[index] = action.payload;
      }
      
      if (state.currentTask?.id === action.payload.id) {
        state.currentTask = action.payload;
      }
    },
    removeTask: (state, action) => {
      const task = state.tasks.find(t => t.id === action.payload);
      if (task) {
        // Remove from kanban columns
        if (state.kanbanColumns[task.status]) {
          state.kanbanColumns[task.status] = state.kanbanColumns[task.status].filter(
            t => t.id !== action.payload
          );
        }
      }
      
      state.tasks = state.tasks.filter(t => t.id !== action.payload);
      if (state.currentTask?.id === action.payload) {
        state.currentTask = null;
      }
    },
    updateKanbanColumns: (state, action) => {
      state.kanbanColumns = action.payload;
    },
    moveTaskInKanban: (state, action) => {
      const { taskId, sourceStatus, destinationStatus, newIndex } = action.payload;
      
      // Remove from source column
      if (state.kanbanColumns[sourceStatus]) {
        state.kanbanColumns[sourceStatus] = state.kanbanColumns[sourceStatus].filter(
          t => t.id !== taskId
        );
      }
      
      // Add to destination column
      if (state.kanbanColumns[destinationStatus]) {
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          const updatedTask = { ...task, status: destinationStatus };
          state.kanbanColumns[destinationStatus].splice(newIndex, 0, updatedTask);
          
          // Update task in main array
          const taskIndex = state.tasks.findIndex(t => t.id === taskId);
          if (taskIndex !== -1) {
            state.tasks[taskIndex] = updatedTask;
          }
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch tasks
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
        // Update kanban columns
        state.kanbanColumns = {
          todo: action.payload.filter(t => t.status === 'todo'),
          'in-progress': action.payload.filter(t => t.status === 'in-progress'),
          review: action.payload.filter(t => t.status === 'review'),
          done: action.payload.filter(t => t.status === 'done')
        };
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create task
      .addCase(createTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks.unshift(action.payload);
        // Update kanban columns
        const status = action.payload.status;
        if (state.kanbanColumns[status]) {
          state.kanbanColumns[status].unshift(action.payload);
        }
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update task
      .addCase(updateTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          const oldStatus = state.tasks[index].status;
          const newStatus = action.payload.status;
          
          // Remove from old kanban column
          if (state.kanbanColumns[oldStatus]) {
            state.kanbanColumns[oldStatus] = state.kanbanColumns[oldStatus].filter(
              t => t.id !== action.payload.id
            );
          }
          
          // Add to new kanban column
          if (state.kanbanColumns[newStatus]) {
            state.kanbanColumns[newStatus].unshift(action.payload);
          }
          
          state.tasks[index] = action.payload;
        }
        
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete task
      .addCase(deleteTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.loading = false;
        const task = state.tasks.find(t => t.id === action.payload);
        if (task) {
          // Remove from kanban columns
          if (state.kanbanColumns[task.status]) {
            state.kanbanColumns[task.status] = state.kanbanColumns[task.status].filter(
              t => t.id !== action.payload
            );
          }
        }
        
        state.tasks = state.tasks.filter(t => t.id !== action.payload);
        if (state.currentTask?.id === action.payload) {
          state.currentTask = null;
        }
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update task status
      .addCase(updateTaskStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          const oldStatus = state.tasks[index].status;
          const newStatus = action.payload.status;
          
          // Remove from old kanban column
          if (state.kanbanColumns[oldStatus]) {
            state.kanbanColumns[oldStatus] = state.kanbanColumns[oldStatus].filter(
              t => t.id !== action.payload.id
            );
          }
          
          // Add to new kanban column
          if (state.kanbanColumns[newStatus]) {
            state.kanbanColumns[newStatus].unshift(action.payload);
          }
          
          state.tasks[index] = action.payload;
        }
        
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
      })
      .addCase(updateTaskStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Assign task
      .addCase(assignTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(assignTask.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
      })
      .addCase(assignTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const {
  clearError,
  setCurrentTask,
  clearCurrentTask,
  updateFilters,
  clearFilters,
  addTask,
  updateTaskInState,
  removeTask,
  updateKanbanColumns,
  moveTaskInKanban
} = taskSlice.actions;

// Selectors
export const selectTasks = (state) => state.tasks.tasks;
export const selectCurrentTask = (state) => state.tasks.currentTask;
export const selectTasksLoading = (state) => state.tasks.loading;
export const selectTasksError = (state) => state.tasks.error;
export const selectTaskFilters = (state) => state.tasks.filters;
export const selectKanbanColumns = (state) => state.tasks.kanbanColumns;

export const selectFilteredTasks = (state) => {
  const { tasks, filters } = state.tasks;
  let filtered = [...tasks];

  // Filter by status
  if (filters.status !== 'all') {
    filtered = filtered.filter(task => task.status === filters.status);
  }

  // Filter by priority
  if (filters.priority !== 'all') {
    filtered = filtered.filter(task => task.priority === filters.priority);
  }

  // Filter by assignee
  if (filters.assignee !== 'all') {
    if (filters.assignee === 'me') {
      // TODO: Get current user ID from auth state
      filtered = filtered.filter(task => task.assignee === 'current-user-id');
    } else {
      filtered = filtered.filter(task => task.assignee === filters.assignee);
    }
  }

  // Filter by project
  if (filters.projectId !== 'all') {
    filtered = filtered.filter(task => task.projectId === filters.projectId);
  }

  // Filter by search
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(task =>
      task.title.toLowerCase().includes(searchLower) ||
      task.description.toLowerCase().includes(searchLower)
    );
  }

  // Sort
  filtered.sort((a, b) => {
    const aValue = a[filters.sortBy];
    const bValue = b[filters.sortBy];
    
    if (filters.sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  return filtered;
};

export default taskSlice.reducer;
