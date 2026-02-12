'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const res = await api.get('/payouts');
                setTransactions(res.data);
            } catch (error) {
                console.error('Failed to fetch transactions', error);
            } finally {
                setLoading(false);
            }
        };
        fetchTransactions();
    }, []);

    const filteredTransactions = transactions.filter(t =>
        t.beneficiary?.name.toLowerCase().includes(filter.toLowerCase()) ||
        t.status.toLowerCase().includes(filter.toLowerCase()) ||
        t.id.includes(filter)
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>A list of all processed payouts and their status.</CardDescription>
                    <div className="mt-4">
                        <Input
                            placeholder="Filter by name, status, or ID..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="max-w-sm"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Transaction ID</TableHead>
                                <TableHead>Beneficiary</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Mesta ID</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTransactions.map((tx) => (
                                <TableRow key={tx.id}>
                                    <TableCell className="font-mono text-xs">{tx.id.slice(0, 8)}...</TableCell>
                                    <TableCell>{tx.beneficiary?.name}</TableCell>
                                    <TableCell>{tx.amount} {tx.currency}</TableCell>
                                    <TableCell>
                                        <Badge variant={tx.status === 'COMPLETED' ? 'default' : tx.status === 'FAILED' ? 'destructive' : 'secondary'}>
                                            {tx.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{new Date(tx.createdAt).toLocaleString()}</TableCell>
                                    <TableCell className="font-mono text-xs text-muted-foreground">
                                        {tx.mestaPayoutId || '-'}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredTransactions.length === 0 && !loading && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24">
                                        No transactions found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
