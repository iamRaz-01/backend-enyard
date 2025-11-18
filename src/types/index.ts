export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Error types
export interface AppError extends Error {
  statusCode: number;
  isOperational: boolean;
}

// Export all types from their respective modules
export * from "./user";
export * from "./leadership";
export * from "./notification";
export * from "./businessApplication";
