export const environment = {
  appName: import.meta.env.VITE_APP_NAME ?? "EDMAPRA_NRE",
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api",
  enableMockData: import.meta.env.VITE_ENABLE_MOCK_DATA !== "false",
};
