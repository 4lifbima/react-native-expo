/**
 * Generates an idempotency key for submission POST requests so retries
 * of the same submission attempt do not create duplicate records.
 */
export function generateIdempotencyKey(taskId: string): string {
  const randomSegment = () =>
    Math.floor((1 + Math.random()) * 0x10000000)
      .toString(16)
      .slice(1);

  const sanitizedTaskId = taskId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'task';
  const timestamp = Date.now().toString(36);
  return `sub_${sanitizedTaskId}_${timestamp}_${randomSegment()}${randomSegment()}`;
}

