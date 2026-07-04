import { BedSection } from '@/components/garden/BedSection';
import { SuppliesCard } from '@/components/garden/SuppliesCard';
import { PlantCard } from '@/components/garden/PlantCard';
import { GardenToolbar } from '@/components/garden/GardenToolbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { createGuestDataClient } from '@/lib/supabase/data';
import { Bed, Plant, Supply } from '@/lib/types';
import { Sprout } from 'lucide-react';

export const revalidate = 0;

async function getGardenData() {
  // Guest-mode reads use the shared server client — service-role when
  // configured, otherwise anon + guest RLS policies. See lib/supabase/data.ts.
  const supabase = createGuestDataClient();

  const [plantsRes, bedsRes, suppliesRes] = await Promise.all([
    supabase.from('plants').select('*').order('type').order('name'),
    supabase.from('beds').select('*').order('name'),
    supabase.from('supplies').select('*').order('item'),
  ]);

  return {
    plants: (plantsRes.data ?? []) as Plant[],
    beds: (bedsRes.data ?? []) as Bed[],
    supplies: (suppliesRes.data ?? []) as Supply[],
  };
}

export default async function GardenPage() {
  let plants: Plant[] = [];
  let beds: Bed[] = [];
  let supplies: Supply[] = [];
  let error: string | null = null;

  try {
    ({ plants, beds, supplies } = await getGardenData());
  } catch {
    error = 'Could not load garden data — check your Supabase connection.';
  }

  const planted = plants.filter((p) => p.status !== 'wishlist');
  const wishlist = plants.filter((p) => p.status === 'wishlist');

  const bedsWithPlants = beds.map((bed) => ({
    ...bed,
    plants: planted.filter((p) => p.bed_id === bed.id),
  }));

  const unassigned = planted.filter((p) => !p.bed_id);

  return (
    <div className="max-w-5xl mx-auto w-full px-4 md:px-10 py-10 md:py-14 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-forest-deep">
            My Sanctuary
          </h1>
          <p className="text-ink/55 mt-2">
            Cultivating balance, one leaf at a time · Summer 2026 · Chris &amp; Bill
          </p>
        </div>
        <GardenToolbar beds={beds} />
      </div>

      {error && (
        <div className="glass rounded-2xl border-peach/70 p-5 text-sm text-soil-700">
          {error}
        </div>
      )}

      <Tabs defaultValue="beds">
        <TabsList>
          <TabsTrigger value="beds">By Bed</TabsTrigger>
          <TabsTrigger value="all">All Plants</TabsTrigger>
          <TabsTrigger value="supplies">Supplies</TabsTrigger>
        </TabsList>

        {/* BED VIEW */}
        <TabsContent value="beds" className="space-y-10">
          {bedsWithPlants.map((bed) => (
            <BedSection key={bed.id} bed={bed} beds={beds} editable />
          ))}

          {unassigned.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-lg text-forest">Unassigned plants</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {unassigned.map((p) => (
                  <PlantCard key={p.id} plant={p} beds={beds} editable />
                ))}
              </div>
            </section>
          )}

          {wishlist.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-serif text-lg text-forest">Wishlist</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlist.map((p) => (
                  <PlantCard key={p.id} plant={p} beds={beds} editable />
                ))}
              </div>
            </section>
          )}

          {bedsWithPlants.length === 0 && planted.length === 0 && !error && (
            <div role="status" className="text-center py-20 text-ink/45 space-y-3">
              <Sprout className="h-10 w-10 mx-auto text-zen-300" aria-hidden="true" />
              <p className="font-serif text-lg">
                No plants yet. Your garden is waiting to grow.
              </p>
            </div>
          )}
        </TabsContent>

        {/* ALL PLANTS VIEW */}
        <TabsContent value="all">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {plants.map((p) => (
              <PlantCard key={p.id} plant={p} beds={beds} editable />
            ))}
          </div>
          {plants.length === 0 && !error && (
            <p role="status" className="text-center py-20 text-ink/45 font-serif text-lg">
              No plants yet.
            </p>
          )}
        </TabsContent>

        {/* SUPPLIES VIEW */}
        <TabsContent value="supplies">
          {supplies.length > 0 ? (
            <SuppliesCard supplies={supplies} />
          ) : (
            <p role="status" className="text-center py-20 text-ink/45 font-serif text-lg">
              No supplies recorded yet.
            </p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
