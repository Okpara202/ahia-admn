import {
  FileText,
  Gavel,
  MessagesSquare,
  Store,
  Wallet,
} from "lucide-react";

import { StatCard } from "@/components/StatCard";
import { formatNaira } from "@/lib/format";
import type { UserCounts } from "@/types";

export function UserStats({
  counts,
  owedBalance,
}: {
  counts: UserCounts;
  owedBalance: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <StatCard
        label="Disputes raised"
        value={`${counts.disputesRaised}`}
        icon={Gavel}
        tone={counts.disputesRaised > 0 ? "warning" : "default"}
      />
      <StatCard
        label="Owed balance"
        value={formatNaira(owedBalance)}
        icon={Wallet}
        tone={owedBalance > 0 ? "success" : "default"}
      />
      <StatCard label="Shops" value={`${counts.shops}`} icon={Store} />
      <StatCard
        label="Invoices (buyer)"
        value={`${counts.invoicesAsBuyer}`}
        icon={FileText}
      />
      <StatCard
        label="Invoices (seller)"
        value={`${counts.invoicesAsSeller}`}
        icon={FileText}
      />
      <StatCard
        label="Conversations"
        value={`${counts.buyerConversations + counts.sellerConversations}`}
        icon={MessagesSquare}
      />
    </div>
  );
}
