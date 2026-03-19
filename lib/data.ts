const apiFetch = async (input, init) => fetch(input, { credentials: 'include', ...init });


export type TaskType = 'link' | 'pdf' | 'video' | 'text' | 'quiz';

export interface Task {
  id: string;
  day: number;
  title: string;
  description: string;
  type: TaskType;
  content: string; // URL or text content
  estimatedTime: string; // e.g., "15 mins"
  courseId?: string;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  _count?: {
    tasks: number;
    userCourses: number;
  };
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  startDate: string; // ISO date string
  completedTasks: string[]; // Array of task IDs (kept for backward compatibility)
  completions?: { taskId: string, completedAt: string }[];
  assignedCourseIds?: string[]; // Array of course IDs
  avatar?: string;
  mobileNumber?: string;
  department?: string;
  address?: string;
  bio?: string;
}

export const getTasks = async (): Promise<Task[]> => {
  const res = await apiFetch('/api/tasks');
  if (!res.ok) return [];
  return res.json();
};

export const getTaskById = async (id: string): Promise<Task | null> => {
  const res = await apiFetch(`/api/tasks/${id}`);
  if (!res.ok) return null;
  return res.json();
};

export const getEmployee = async (id: string): Promise<Employee | undefined> => {
  const res = await apiFetch(`/api/user?id=${id}`);
  if (!res.ok) return undefined;
  return res.json();
};

export const getCurrentEmployee = async (): Promise<Employee | undefined> => {
  const res = await apiFetch('/api/employee/me');
  if (!res.ok) return undefined;
  return res.json();
};

export const getAllEmployees = async (): Promise<Employee[]> => {
  const res = await apiFetch('/api/employees');
  if (!res.ok) return [];
  return res.json();
};

export const toggleTaskCompletion = async (employeeId: string, taskId: string) => {
  // We need to know the current state to toggle, but for the API we just send the desired state.
  // However, the UI handles the optimistic state.
  // Let's assume the UI sends the *new* state (completed: true/false).
  // But the current signature is just (employeeId, taskId).
  // We'll modify the signature in the usage or here.
  // For now, let's fetch the user to check status, then toggle.
  // Ideally, the UI should pass the 'completed' boolean.
  
  const employee = await getEmployee(employeeId);
  if (!employee) return;
  
  const isCompleted = employee.completedTasks.includes(taskId);
  
  await apiFetch('/api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskId, completed: !isCompleted }),
  });
  
  return;
};

export const addTask = async (task: Omit<Task, 'id'>) => {
  const res = await apiFetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  return res.json();
};

export const updateTask = async (task: Task) => {
  const res = await apiFetch('/api/tasks', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  return res.json();
};

export const deleteTask = async (id: string) => {
  await apiFetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
};

export const addEmployee = async (employee: Omit<Employee, 'id' | 'completedTasks'>) => {
  const res = await apiFetch('/api/employees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(employee),
  });
  return res.json();
};

export const deleteEmployee = async (id: string) => {
  await apiFetch(`/api/employees?id=${id}`, { method: 'DELETE' });
};

export const updateEmployeeProfile = async (
  id: string, 
  name: string, 
  avatar?: string,
  mobileNumber?: string,
  department?: string,
  address?: string,
  bio?: string
) => {
  const res = await apiFetch('/api/user', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, name, avatar, mobileNumber, department, address, bio }),
  });
  return res.json();
};

export const getCourses = async (): Promise<Course[]> => {
  const res = await apiFetch('/api/courses', { cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
};

export const addCourse = async (course: { title: string, description?: string }) => {
  const res = await apiFetch('/api/courses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(course),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create course');
  }
  return res.json();
};

export const deleteCourse = async (id: string) => {
  const res = await apiFetch(`/api/courses/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to delete course');
  }
  return res.json();
};

export const updateCourse = async (id: string, course: { title: string, description?: string }) => {
  const res = await apiFetch(`/api/courses/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(course),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to update course');
  }
  return res.json();
};

export const assignCourse = async (userId: string, courseId: string) => {
  const res = await apiFetch('/api/admin/assign-course', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, courseId }),
  });
  return res.json();
};
