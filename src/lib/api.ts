export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;
  missingDependency?: string;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string>,
    missingDependency?: string
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.missingDependency = missingDependency;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the InterCompute API server. Verify that the backend service is running on port 4000.',
      0
    );
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new ApiError(
      typeof data.error === 'string' ? data.error : `Request failed with status ${response.status}`,
      response.status,
      data.fieldErrors as Record<string, string> | undefined,
      typeof data.missingDependency === 'string' ? data.missingDependency : undefined
    );
  }

  return data as T;
}
