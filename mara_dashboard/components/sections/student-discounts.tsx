import { useEffect, useState } from 'react';
import { apiJson } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface StudentDiscountsProps {
  studentId: string;
  onSuccess?: () => void;
}

export function StudentDiscounts({ studentId, onSuccess }: StudentDiscountsProps) {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [term, setTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [terms, setTerms] = useState<any[]>([]);

  async function fetchDiscounts() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiJson<any[]>(`/student-discounts/?student=${studentId}`);
      setDiscounts(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load discounts');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDiscounts();
    // Fetch terms for dropdown
    apiJson<any[]>('/terms/').then(setTerms).catch(() => setTerms([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await apiJson('/student-discounts/', {
        method: 'POST',
        body: JSON.stringify({
          student: studentId,
          term,
          amount_kes: amount,
          reason,
        }),
        headers: { 'Content-Type': 'application/json' },
      });
      toast.success('Discount saved!');
      setSuccess('Discount saved!');
      setAmount('');
      setReason('');
      setTerm('');
      fetchDiscounts();
      if (onSuccess) {
        // Close modal immediately on success
        onSuccess();
      }
    } catch (e: any) {
      setError(e.message || 'Failed to save discount');
      toast.error(e.message || 'Failed to save discount');
    }
  }

  return (
    <div className="p-4 mb-4">
      <h3 className="font-semibold mb-2">Discounts</h3>
      {loading ? (
        <div>Loading discounts…</div>
      ) : discounts.length === 0 ? (
        <div className="text-muted-foreground mb-2">No discounts found.</div>
      ) : (
        <ul className="mb-2">
          {discounts.map((d) => (
            <li key={d.id} className="text-sm mb-1">
              Term: {d.term} — Amount: KES {d.amount_kes} {d.reason && `— ${d.reason}`}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} className="space-y-2">
        <Label>Term</Label>
        <Select value={term} onValueChange={setTerm} required>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select term" />
          </SelectTrigger>
          <SelectContent>
            {terms.map(t => (
              <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Label>Amount (KES)</Label>
        <Input value={amount} onChange={e => setAmount(e.target.value)} type="number" min="0" required />
        <Label>Reason</Label>
        <Input value={reason} onChange={e => setReason(e.target.value)} placeholder="Optional" />
        {/* {error && <div className="text-destructive text-sm">{error}</div>} */}
        {success && <div className="text-green-600 text-sm">{success}</div>}
        <Button type="submit">Save Discount</Button>
      </form>
    </div>
  );
}
