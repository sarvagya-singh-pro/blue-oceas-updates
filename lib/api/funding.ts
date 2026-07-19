import type { FundingEvent } from '@/types';
import { mockDelay } from './mock-delay';

const MOCK_FUNDING: FundingEvent[] = [
  {
    id: 'fund-1',
    company: 'Quantum Labs',
    round: 'Series C',
    amount: '$120M',
    date: new Date('2026-07-18'),
    investor: 'Sequoia Capital',
  },
  {
    id: 'fund-2',
    company: 'Nebula AI',
    round: 'Seed',
    amount: '$4.5M',
    date: new Date('2026-07-17'),
    investor: 'Y Combinator',
  },
  {
    id: 'fund-3',
    company: 'Vertex AI Systems',
    round: 'Series B',
    amount: '$45M',
    date: new Date('2026-07-10'),
    investor: 'Accel',
  },
  {
    id: 'fund-4',
    company: 'Nautilus Analytics',
    round: 'Series B',
    amount: '$78M',
    date: new Date('2026-06-28'),
    investor: 'Andreessen Horowitz',
  },
];

export async function getFundingEvents(): Promise<FundingEvent[]> {
  await mockDelay();
  return MOCK_FUNDING.map((e) => ({ ...e, date: new Date(e.date) }));
}

export async function getFundingEvent(id: string): Promise<FundingEvent | null> {
  await mockDelay(200);
  const event = MOCK_FUNDING.find((e) => e.id === id);
  return event ? { ...event, date: new Date(event.date) } : null;
}
