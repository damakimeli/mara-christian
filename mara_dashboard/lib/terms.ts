import { apiFetch } from './api';

export async function fetchCurrentTermId(schoolId: string | null): Promise<number | null> {
    if (!schoolId) return null;
    const res = await apiFetch(`/terms/?school=${encodeURIComponent(schoolId)}&is_active=true`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        return json.data[0].id;
    }
    return null;
}
