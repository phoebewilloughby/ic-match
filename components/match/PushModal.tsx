'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { LP, Fund } from '@/types';

interface PushModalProps {
  open: boolean;
  onClose: () => void;
  onSend: (side: 'lp' | 'fund' | 'both', subjects: { lp: string; fund: string }, bodies: { lp: string; fund: string }) => void;
  lp: LP;
  fund: Fund;
  csmName?: string;
}

export function PushModal({ open, onClose, onSend, lp, fund, csmName = 'Phoebe Willoughby' }: PushModalProps) {
  const defaultLpSubject = `Introduction to ${fund.name} — ${fund.strategy.replace(/([A-Z])/g, ' $1').trim()} Strategy`;
  const defaultFundSubject = `Qualified Investor Introduction — ${lp.name}`;

  const defaultLpBody = `Hi ${lp.primaryContact.firstName},

I wanted to introduce you to ${fund.name}, a ${fund.strategy.replace(/([A-Z])/g, ' $1').trim()} manager based in ${fund.hqCity} with a ${fund.yearsOperating}-year track record.

Given your focus on ${lp.preferences.strategiesInterested[0]?.strategy?.replace(/([A-Z])/g, ' $1').trim() ?? 'alternatives'}, I believe ${fund.name} could be a compelling fit. Their fund AUM is ${fund.fundAumLabel} with ${fund.capacityRemainingPct}% capacity remaining.

I'd love to connect you with ${fund.primaryContact.firstName} ${fund.primaryContact.lastName} (${fund.primaryContact.title}) for an introductory call.

Best,
${csmName}
iConnections`;

  const defaultFundBody = `Hi ${fund.primaryContact.firstName},

I'd like to introduce you to ${lp.name}, a ${lp.type.replace(/([A-Z])/g, ' $1').trim()} based in ${lp.hqCity} with ${lp.aumLabel} in AUM.

${lp.name} has been actively seeking exposure to ${fund.strategy.replace(/([A-Z])/g, ' $1').trim()} and I believe your fund would resonate well with their investment mandate and ticket size of $${(lp.preferences.ticketRange[0] / 1e6).toFixed(0)}–$${(lp.preferences.ticketRange[1] / 1e6).toFixed(0)}M.

I'd recommend connecting with ${lp.primaryContact.firstName} ${lp.primaryContact.lastName} (${lp.primaryContact.title}) at your earliest convenience.

Best,
${csmName}
iConnections`;

  const [lpSubject, setLpSubject] = useState(defaultLpSubject);
  const [fundSubject, setFundSubject] = useState(defaultFundSubject);
  const [lpBody, setLpBody] = useState(defaultLpBody);
  const [fundBody, setFundBody] = useState(defaultFundBody);

  const handleSend = (side: 'lp' | 'fund' | 'both') => {
    onSend(side, { lp: lpSubject, fund: fundSubject }, { lp: lpBody, fund: fundBody });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Push Match — Draft Introductions</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="lp">
          <TabsList className="mb-4">
            <TabsTrigger value="lp">Email to LP</TabsTrigger>
            <TabsTrigger value="fund">Email to Fund</TabsTrigger>
          </TabsList>

          <TabsContent value="lp" className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#6B6B6B] mb-1">To</label>
              <Input
                value={`${lp.primaryContact.firstName} ${lp.primaryContact.lastName} <${lp.primaryContact.email}>`}
                readOnly
                className="bg-[#FAFAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B6B6B] mb-1">Subject</label>
              <Input value={lpSubject} onChange={e => setLpSubject(e.target.value)} className="text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B6B6B] mb-1">Body</label>
              <textarea
                className="w-full border border-[#E5E5E5] rounded-md p-3 text-sm min-h-[200px] resize-none focus:outline-none focus:ring-2 focus:ring-[#6A2B7E]/30"
                value={lpBody}
                onChange={e => setLpBody(e.target.value)}
              />
            </div>
          </TabsContent>

          <TabsContent value="fund" className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#6B6B6B] mb-1">To</label>
              <Input
                value={`${fund.primaryContact.firstName} ${fund.primaryContact.lastName} <${fund.primaryContact.email}>`}
                readOnly
                className="bg-[#FAFAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B6B6B] mb-1">Subject</label>
              <Input value={fundSubject} onChange={e => setFundSubject(e.target.value)} className="text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B6B6B] mb-1">Body</label>
              <textarea
                className="w-full border border-[#E5E5E5] rounded-md p-3 text-sm min-h-[200px] resize-none focus:outline-none focus:ring-2 focus:ring-[#6A2B7E]/30"
                value={fundBody}
                onChange={e => setFundBody(e.target.value)}
              />
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex items-center gap-2 pt-2 border-t border-[#E5E5E5]">
          <Button onClick={() => handleSend('lp')} variant="outline" size="sm">
            Send to LP only
          </Button>
          <Button onClick={() => handleSend('fund')} variant="outline" size="sm">
            Send to Fund only
          </Button>
          <Button onClick={() => handleSend('both')} size="sm" className="bg-[#6A2B7E] hover:bg-[#5a2268] text-white">
            Send Both
          </Button>
          <button onClick={onClose} className="ml-auto text-sm text-[#6B6B6B] hover:text-[#0A0A0A]">
            Cancel
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
