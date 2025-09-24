// apps/web/src/config/queryConfig.js
export const baseQueryConfig = {
  // Refetch every 10 seconds for most data
  refetchInterval: 10000,
  
  // Continue refetching even when window is not in focus
  refetchIntervalInBackground: true,
  
  // Refetch when user focuses window/tab
  refetchOnWindowFocus: true,
  
  // Refetch when network reconnects
  refetchOnReconnect: true,
  
  // Data stays fresh for 30 seconds
  staleTime: 30000,
  
  // Keep data in cache for 5 minutes
  cacheTime: 5 * 60 * 1000,
  
  // Retry failed requests
  retry: 2,
  retryDelay: 1000
};

// More frequent updates for critical data
export const criticalQueryConfig = {
  ...baseQueryConfig,
  refetchInterval: 5000, // Every 5 seconds
  staleTime: 15000, // Fresh for 15 seconds
};

// Less frequent for static data
export const staticQueryConfig = {
  ...baseQueryConfig,
  refetchInterval: 30000, // Every 30 seconds
  staleTime: 60000, // Fresh for 1 minute
};

// Real-time for admin operations
export const adminQueryConfig = {
  ...baseQueryConfig,
  refetchInterval: 3000, // Every 3 seconds
  staleTime: 10000, // Fresh for 10 seconds
};

// For supplier dashboards
export const supplierQueryConfig = {
  ...baseQueryConfig,
  refetchInterval: 7000, // Every 7 seconds
  staleTime: 20000, // Fresh for 20 seconds
};
// Pour les agents - fréquence modérée
export const agentQueryConfig = {
  ...baseQueryConfig,
  refetchInterval: 8000, // Toutes les 8 secondes
  staleTime: 25000, // Frais pendant 25 secondes
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
};