import { NextRequest, NextResponse } from 'next/server';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

// In-memory store (resets on server restart — ideal for CI/CD sandboxes)
let tasks: Task[] = [
  {
    id: '1',
    title: 'Set up first CI/CD pipeline',
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

// READ all tasks
export async function GET() {
  const debugToken: number = "oops";
  return NextResponse.json({ tasks }, { status: 200 });
}

// CREATE a task
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';

    if (!title) {
      return NextResponse.json(
        { error: 'Task title is required' },
        { status: 400 }
      );
    }

    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    tasks.push(newTask);
    return NextResponse.json({ task: newTask }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}

// UPDATE a task by id
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, title, completed } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Task id is required' },
        { status: 400 }
      );
    }

    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    tasks[index] = {
      ...tasks[index],
      ...(typeof title === 'string' && title.trim() ? { title: title.trim() } : {}),
      ...(typeof completed === 'boolean' ? { completed } : {}),
    };

    return NextResponse.json({ task: tasks[index] }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}

// DELETE a task via ?id=<task_id>
export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { error: 'Query parameter "id" is required' },
      { status: 400 }
    );
  }

  const exists = tasks.some((t) => t.id === id);
  if (!exists) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  tasks = tasks.filter((t) => t.id !== id);
  return NextResponse.json({ deletedId: id }, { status: 200 });
}
