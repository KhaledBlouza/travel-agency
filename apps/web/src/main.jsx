// apps/web/src/main.jsx - Enhanced version
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { baseQueryConfig } from './config/queryConfig.js'
import './index.css'

// Enhanced QueryClient with real-time features
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      ...baseQueryConfig,
      // Enable background refetch when data becomes stale
      refetchOnMount: true,
      // Show loading state for important updates
      notifyOnChangeProps: ['data', 'error'],
    },
    mutations: {
      // Optimistically update UI
      onSettled: () => {
        // Invalidate and refetch related queries after mutations
        queryClient.invalidateQueries();
      }
    }
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)