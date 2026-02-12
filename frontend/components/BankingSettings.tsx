'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const bankingSchema = z.object({
    accountNumber: z.string().min(5, "Account Number must be at least 5 digits"),
    bankName: z.string().min(2, "Bank Name is required"),
});

export default function BankingSettings({ user, onUpdate }: { user: any, onUpdate: () => void }) {
    const [loading, setLoading] = useState(false);

    const form = useForm<z.infer<typeof bankingSchema>>({
        resolver: zodResolver(bankingSchema),
        defaultValues: {
            accountNumber: user?.accountNumber || '',
            bankName: user?.bankName || '',
        }
    });

    useEffect(() => {
        if (user) {
            form.reset({
                accountNumber: user.accountNumber || '',
                bankName: user.bankName || '',
            });
        }
    }, [user, form]);

    const onSubmit = async (values: z.infer<typeof bankingSchema>) => {
        setLoading(true);
        try {
            await api.put('/internal/banking', values);
            onUpdate();
            alert('Banking details updated!');
        } catch (error: any) {
            console.error('Update failed', error);
            alert(error.response?.data?.message || 'Update Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Banking Information</CardTitle>
                <CardDescription>Set your account details to receive internal transfers.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="accountNumber" render={({ field }) => (
                            <FormItem><FormLabel>Account Number</FormLabel><FormControl><Input placeholder="123456789" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="bankName" render={({ field }) => (
                            <FormItem><FormLabel>Bank Name</FormLabel><FormControl><Input placeholder="Chase Bank" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Details'}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
