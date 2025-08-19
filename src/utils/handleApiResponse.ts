// src/api/handleApiResponse.ts
export async function handleApiResponse<T>(
    res: Response,
    defaultValue: T
  ): Promise<T> {
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API error: ${res.status} - ${errText}`);
    }
    const json = await res.json();
    return json.data ?? defaultValue;
  }
  