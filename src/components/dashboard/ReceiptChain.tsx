'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Receipt } from '@/types';
import { useAgentMeshStore } from '@/lib/store';
import { FileCheck2 } from 'lucide-react';

function truncateHash(hash: string) {
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}

function ReceiptItem({ receipt }: { receipt: Receipt }) {
  const timeStr = new Date(receipt.timestamp).toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="relative flex gap-3 pb-4 last:pb-0">
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-muted">
          <FileCheck2 className="h-3 w-3 text-blue-400" />
        </div>
        <div className="w-px flex-1 bg-border" />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 space-y-1 pb-2">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[10px] font-mono uppercase tracking-wider">
            {receipt.actionType}
          </Badge>
          <span className="font-mono text-[10px] text-muted-foreground">{timeStr}</span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px]">
          <span className="text-muted-foreground">Input</span>
          <span className="font-mono text-muted-foreground">{truncateHash(receipt.inputHash)}</span>
          <span className="text-muted-foreground">Output</span>
          <span className="font-mono text-muted-foreground">{truncateHash(receipt.outputHash)}</span>
          {receipt.txHash && (
            <>
              <span className="text-muted-foreground">Tx</span>
              <span className="font-mono text-blue-400">{truncateHash(receipt.txHash)}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ReceiptChain() {
  const receipts = useAgentMeshStore((s) => s.receipts);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">Receipt Chain</CardTitle>
        <Badge variant="secondary" className="font-mono text-[10px]">
          ERC-8004
        </Badge>
      </CardHeader>
      <CardContent>
        {receipts.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-6">
            No receipts yet
          </p>
        ) : (
          <ScrollArea className="h-[340px] pr-3">
            <div className="space-y-0">
              {receipts.map((r) => (
                <ReceiptItem key={r.id} receipt={r} />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
