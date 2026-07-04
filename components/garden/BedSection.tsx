import { Bed, Plant } from "@/lib/types";
import { PlantCard } from "./PlantCard";
import { BedEditButton } from "./BedEditButton";
import { Layers } from "lucide-react";

interface BedSectionProps {
  bed: Bed & { plants: Plant[] };
  beds?: Bed[];
  editable?: boolean;
}

const BED_TYPE_LABEL: Record<string, string> = {
  raised: "Raised Bed",
  container: "Container",
  "in-ground": "In-Ground",
  pot: "Planter Pots",
};

export function BedSection({ bed, beds = [], editable = false }: BedSectionProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2.5">
        <Layers className="h-4 w-4 text-zen-600" />
        <h2 className="font-serif text-lg text-forest">{bed.name}</h2>
        <span className="text-xs font-semibold text-zen-700 bg-zen-100/70 rounded-full px-2.5 py-1">
          {BED_TYPE_LABEL[bed.type] ?? bed.type}
        </span>
        <span className="text-xs text-ink/45">{bed.plants.length} plants</span>
        {editable && <BedEditButton bed={bed} />}
      </div>
      {bed.notes && (
        <p className="text-xs text-ink/50 italic font-serif">{bed.notes}</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {bed.plants.map((plant) => (
          <PlantCard key={plant.id} plant={plant} beds={beds} editable={editable} />
        ))}
      </div>
    </section>
  );
}
