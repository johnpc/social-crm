import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Check } from 'lucide-react';

interface MessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message: string | null;
}

export function MessageModal({
  open,
  onOpenChange,
  message,
}: MessageModalProps) {
  const [copied, setCopied] = useState(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle>Generated Message</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-lg border">
            <p className="text-slate-900 whitespace-pre-wrap">{message}</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={async () => {
                if (message) {
                  await navigator.clipboard.writeText(message);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }
              }}
              className="bg-green-400 hover:bg-green-500"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copied
                </>
              ) : (
                'Copy'
              )}
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
