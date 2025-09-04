import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sidebarOpen: false,
  theme: 'light',
  sidebarCollapsed: false,
  modals: {
    createProject: false,
    createTask: false,
    editProject: false,
    editTask: false,
    deleteConfirm: false,
    userProfile: false,
    settings: false
  },
  notifications: {
    show: false,
    type: 'info',
    message: '',
    duration: 5000
  },
  loading: {
    global: false,
    auth: false,
    projects: false,
    tasks: false,
    notifications: false
  },
  search: {
    query: '',
    isOpen: false,
    results: [],
    loading: false
  },
  filters: {
    projects: {
      status: 'all',
      search: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    },
    tasks: {
      status: 'all',
      priority: 'all',
      assignee: 'all',
      projectId: 'all',
      search: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    }
  },
  pagination: {
    projects: {
      page: 1,
      limit: 10,
      total: 0
    },
    tasks: {
      page: 1,
      limit: 20,
      total: 0
    }
  },
  viewMode: {
    projects: 'grid', // 'grid' or 'list'
    tasks: 'kanban' // 'kanban' or 'list'
  },
  selectedItems: {
    projects: [],
    tasks: []
  },
  dragAndDrop: {
    isDragging: false,
    draggedItem: null,
    dropTarget: null
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Sidebar actions
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    openSidebar: (state) => {
      state.sidebarOpen = true;
    },
    closeSidebar: (state) => {
      state.sidebarOpen = false;
    },
    toggleSidebarCollapsed: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action) => {
      state.sidebarCollapsed = action.payload;
    },

    // Theme actions
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
    },

    // Modal actions
    openModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals.hasOwnProperty(modalName)) {
        state.modals[modalName] = true;
      }
    },
    closeModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals.hasOwnProperty(modalName)) {
        state.modals[modalName] = false;
      }
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        state.modals[key] = false;
      });
    },

    // Notification actions
    showNotification: (state, action) => {
      state.notifications = {
        ...state.notifications,
        ...action.payload,
        show: true
      };
    },
    hideNotification: (state) => {
      state.notifications.show = false;
    },

    // Loading actions
    setGlobalLoading: (state, action) => {
      state.loading.global = action.payload;
    },
    setLoading: (state, action) => {
      const { key, value } = action.payload;
      if (state.loading.hasOwnProperty(key)) {
        state.loading[key] = value;
      }
    },

    // Search actions
    setSearchQuery: (state, action) => {
      state.search.query = action.payload;
    },
    toggleSearch: (state) => {
      state.search.isOpen = !state.search.isOpen;
    },
    openSearch: (state) => {
      state.search.isOpen = true;
    },
    closeSearch: (state) => {
      state.search.isOpen = false;
    },
    setSearchResults: (state, action) => {
      state.search.results = action.payload;
    },
    setSearchLoading: (state, action) => {
      state.search.loading = action.payload;
    },

    // Filter actions
    updateProjectFilters: (state, action) => {
      state.filters.projects = { ...state.filters.projects, ...action.payload };
    },
    updateTaskFilters: (state, action) => {
      state.filters.tasks = { ...state.filters.tasks, ...action.payload };
    },
    clearProjectFilters: (state) => {
      state.filters.projects = {
        status: 'all',
        search: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
      };
    },
    clearTaskFilters: (state) => {
      state.filters.tasks = {
        status: 'all',
        priority: 'all',
        assignee: 'all',
        projectId: 'all',
        search: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
      };
    },

    // Pagination actions
    setProjectPagination: (state, action) => {
      state.pagination.projects = { ...state.pagination.projects, ...action.payload };
    },
    setTaskPagination: (state, action) => {
      state.pagination.tasks = { ...state.pagination.tasks, ...action.payload };
    },
    resetProjectPagination: (state) => {
      state.pagination.projects.page = 1;
    },
    resetTaskPagination: (state) => {
      state.pagination.tasks.page = 1;
    },

    // View mode actions
    setProjectViewMode: (state, action) => {
      state.viewMode.projects = action.payload;
    },
    setTaskViewMode: (state, action) => {
      state.viewMode.tasks = action.payload;
    },

    // Selection actions
    selectProject: (state, action) => {
      const projectId = action.payload;
      if (!state.selectedItems.projects.includes(projectId)) {
        state.selectedItems.projects.push(projectId);
      }
    },
    deselectProject: (state, action) => {
      const projectId = action.payload;
      state.selectedItems.projects = state.selectedItems.projects.filter(id => id !== projectId);
    },
    selectTask: (state, action) => {
      const taskId = action.payload;
      if (!state.selectedItems.tasks.includes(taskId)) {
        state.selectedItems.tasks.push(taskId);
      }
    },
    deselectTask: (state, action) => {
      const taskId = action.payload;
      state.selectedItems.tasks = state.selectedItems.tasks.filter(id => id !== taskId);
    },
    clearProjectSelection: (state) => {
      state.selectedItems.projects = [];
    },
    clearTaskSelection: (state) => {
      state.selectedItems.tasks = [];
    },
    clearAllSelections: (state) => {
      state.selectedItems.projects = [];
      state.selectedItems.tasks = [];
    },

    // Drag and drop actions
    startDragging: (state, action) => {
      state.dragAndDrop.isDragging = true;
      state.dragAndDrop.draggedItem = action.payload;
    },
    stopDragging: (state) => {
      state.dragAndDrop.isDragging = false;
      state.dragAndDrop.draggedItem = null;
      state.dragAndDrop.dropTarget = null;
    },
    setDropTarget: (state, action) => {
      state.dragAndDrop.dropTarget = action.payload;
    },

    // Reset actions
    resetUI: (state) => {
      return { ...initialState, theme: state.theme };
    }
  }
});

export const {
  // Sidebar
  toggleSidebar,
  openSidebar,
  closeSidebar,
  toggleSidebarCollapsed,
  setSidebarCollapsed,

  // Theme
  toggleTheme,
  setTheme,

  // Modals
  openModal,
  closeModal,
  closeAllModals,

  // Notifications
  showNotification,
  hideNotification,

  // Loading
  setGlobalLoading,
  setLoading,

  // Search
  setSearchQuery,
  toggleSearch,
  openSearch,
  closeSearch,
  setSearchResults,
  setSearchLoading,

  // Filters
  updateProjectFilters,
  updateTaskFilters,
  clearProjectFilters,
  clearTaskFilters,

  // Pagination
  setProjectPagination,
  setTaskPagination,
  resetProjectPagination,
  resetTaskPagination,

  // View modes
  setProjectViewMode,
  setTaskViewMode,

  // Selection
  selectProject,
  deselectProject,
  selectTask,
  deselectTask,
  clearProjectSelection,
  clearTaskSelection,
  clearAllSelections,

  // Drag and drop
  startDragging,
  stopDragging,
  setDropTarget,

  // Reset
  resetUI
} = uiSlice.actions;

// Selectors
export const selectSidebarOpen = (state) => state.ui.sidebarOpen;
export const selectSidebarCollapsed = (state) => state.ui.sidebarCollapsed;
export const selectTheme = (state) => state.ui.theme;
export const selectModals = (state) => state.ui.modals;
export const selectModalOpen = (modalName) => (state) => state.ui.modals[modalName];
export const selectNotifications = (state) => state.ui.notifications;
export const selectLoading = (state) => state.ui.loading;
export const selectGlobalLoading = (state) => state.ui.loading.global;
export const selectSearch = (state) => state.ui.search;
export const selectFilters = (state) => state.ui.filters;
export const selectPagination = (state) => state.ui.pagination;
export const selectViewMode = (state) => state.ui.viewMode;
export const selectSelectedItems = (state) => state.ui.selectedItems;
export const selectDragAndDrop = (state) => state.ui.dragAndDrop;

export default uiSlice.reducer;
