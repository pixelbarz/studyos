import type { Subject, Task } from '../types';
import { generateId } from '../utils/id';
import { todayISO } from '../utils/date';

export function buildSeedSubjects(): Subject[] {
  const now = Date.now();
  return [
    { id: generateId(), name: 'Matemática', color: '#818cf8', progress: 35, totalStudyTime: 0, createdAt: now },
    { id: generateId(), name: 'Português', color: '#f472b6', progress: 20, totalStudyTime: 0, createdAt: now },
    { id: generateId(), name: 'História', color: '#fb923c', progress: 10, totalStudyTime: 0, createdAt: now },
  ];
}

export function buildSeedTasks(subjects: Subject[]): Task[] {
  const now = Date.now();
  const today = todayISO();
  const bySubject = (name: string) => subjects.find((s) => s.name === name)?.id ?? null;

  return [
    {
      id: generateId(),
      title: 'Revisar equações do 2º grau',
      description: 'Refazer os exercícios da lista 4.',
      subjectId: bySubject('Matemática'),
      dueDate: today,
      dueTime: '19:00',
      priority: 'alta',
      completed: false,
      createdAt: now,
      completedAt: null,
    },
    {
      id: generateId(),
      title: 'Ler capítulo sobre Era Vargas',
      description: '',
      subjectId: bySubject('História'),
      dueDate: today,
      dueTime: null,
      priority: 'media',
      completed: false,
      createdAt: now,
      completedAt: null,
    },
    {
      id: generateId(),
      title: 'Praticar redação dissertativa',
      description: 'Escolher um tema atual e cronometrar 1 hora.',
      subjectId: bySubject('Português'),
      dueDate: today,
      dueTime: null,
      priority: 'baixa',
      completed: true,
      createdAt: now - 86400000,
      completedAt: now,
    },
  ];
}
