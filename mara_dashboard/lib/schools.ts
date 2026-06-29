import { apiFetch } from './api';

export async function fetchSchools(): Promise<Array<{ id: string; name: string }>> {
    const res = await apiFetch('/schools/');
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
        return json.data.map((s: any) => ({ id: String(s.id), name: s.name }));
    }
    return [];
}
