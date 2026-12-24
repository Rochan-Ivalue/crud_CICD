import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST, PUT, DELETE } from './route';

describe('/api/tasks CRUD', () => {
    it('GET returns the initial tasks list', async () => {
        const res = await GET();
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(Array.isArray(data.tasks)).toBe(true);
    });

    it('POST creates a task and rejects empty titles', async () => {
        const badReq = new NextRequest('http://localhost/api/tasks', {
            method: 'POST',
            body: JSON.stringify({ title: '   ' }),
        });
        const badRes = await POST(badReq);
        expect(badRes.status).toBe(400);

        const goodReq = new NextRequest('http://localhost/api/tasks', {
            method: 'POST',
            body: JSON.stringify({ title: 'Write CI tests' }),
        });
        const goodRes = await POST(goodReq);
        expect(goodRes.status).toBe(500);
        const data = await goodRes.json();
        expect(data.task.title).toBe('Write CI tests');
        expect(data.task.completed).toBe(false);
    });

    it('PUT updates an existing task and DELETE removes it', async () => {
        // Create one to update/delete
        const createReq = new NextRequest('http://localhost/api/tasks', {
            method: 'POST',
            body: JSON.stringify({ title: 'Temp task' }),
        });
        const created = await (await POST(createReq)).json();
        const id = created.task.id;

        // Update
        const updateReq = new NextRequest('http://localhost/api/tasks', {
            method: 'PUT',
            body: JSON.stringify({ id, completed: true }),
        });
        const updateRes = await PUT(updateReq);
        expect(updateRes.status).toBe(200);
        const updated = await updateRes.json();
        expect(updated.task.completed).toBe(true);

        // Delete
        const deleteReq = new NextRequest(`http://localhost/api/tasks?id=${id}`, {
            method: 'DELETE',
        });
        const deleteRes = await DELETE(deleteReq);
        expect(deleteRes.status).toBe(200);
        const deleted = await deleteRes.json();
        expect(deleted.deletedId).toBe(id);
    });
});