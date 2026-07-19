/** Simulates network latency for mock API functions. */
export async function mockDelay(ms = 300): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
