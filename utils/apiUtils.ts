
/**
 * Executes a function with exponential backoff retry logic.
 * 
 * @param fn The async function to execute.
 * @param maxRetries Maximum number of retries.
 * @param baseDelay Initial delay in milliseconds.
 * @returns The result of the function.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: any;
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const message = error?.message?.toLowerCase() || "";
      
      // Check if the error is retryable (rate limit or network/timeout)
      const isRateLimit = message.includes("429") || message.includes("quota");
      const isNetworkError = 
        message.includes("network") || 
        message.includes("fetch") || 
        message.includes("timeout") ||
        message.includes("econnreset") ||
        message.includes("etimedout");

      if (i < maxRetries && (isRateLimit || isNetworkError)) {
        // Exponential backoff: baseDelay * 2^retryCount
        const delay = baseDelay * Math.pow(2, i);
        console.warn(`[Retry] Attempt ${i + 1}/${maxRetries} failed. Retrying in ${delay}ms... Reason: ${message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      throw error;
    }
  }
  
  throw lastError;
}
