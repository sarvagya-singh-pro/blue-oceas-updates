import { notFound } from 'next/navigation';
import CompetitorDetails from '@/components/competitors/competitor-details';
import { prisma } from '@/lib/prisma';

export default async function CompetitorPage({ params }: { params: Promise<{ id: string }> }) {
  // Try to fetch from Prisma
  const { id } = await params;
  
  const competitor = prisma ? await prisma.competitor.findUnique({
    where: { id },
  }) : null;

  if (!competitor) {
    // For demo purposes if seeding hasn't run, fallback to a hardcoded name check
    if (id === 'comp-1') {
      return (
        <div className="p-8">
          <CompetitorDetails name="Nautilus Analytics" />
        </div>
      );
    }
    notFound();
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <CompetitorDetails name={competitor.name} />
    </div>
  );
}
