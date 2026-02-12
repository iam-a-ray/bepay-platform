'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LucideArrowUpRight, LucideWallet, LucideUsers } from 'lucide-react';
import api from '@/lib/api';

export default function DashboardPage() {
    const [stats, setStats] = useState({
        balance: 50000.00, // Mock balance
        payoutsCount: 0,
        beneficiariesCount: 0
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [payoutsRes, beneficiariesRes] = await Promise.all([
                    api.get('/payouts'),
                    api.get('/payouts/beneficiaries')
                ]);
                setStats({
                    balance: 50000.00,
                    payoutsCount: payoutsRes.data.length,
                    beneficiariesCount: beneficiariesRes.data.length
                });
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <div className="flex items-center space-x-2">
                    <Button asChild>
                        <Link href="/dashboard/payouts">
                            <LucideArrowUpRight className="mr-2 h-4 w-4" />
                            New Payout
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                        <LucideWallet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.balance.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Payouts</CardTitle>
                        <LucideArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.payoutsCount}</div>
                        <p className="text-xs text-muted-foreground">Processed this month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Beneficiaries</CardTitle>
                        <LucideUsers className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.beneficiariesCount}</div>
                        <p className="text-xs text-muted-foreground">Verified contacts</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity Section could go here */}
        </div>
    );
}
