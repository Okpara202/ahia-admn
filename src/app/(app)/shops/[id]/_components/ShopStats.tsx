import { FileText, Images, Package, Users as UsersIcon } from "lucide-react";

import { StatCard } from "@/components/StatCard";
import type { ShopCounts } from "@/types";

export function ShopStats({ counts }: { counts: ShopCounts }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Products" value={`${counts.products}`} icon={Package} />
      <StatCard label="Followers" value={`${counts.followers}`} icon={UsersIcon} />
      <StatCard
        label="Discover posts"
        value={`${counts.discoverPosts}`}
        icon={FileText}
      />
      <StatCard label="Stories" value={`${counts.stories}`} icon={Images} />
    </div>
  );
}
