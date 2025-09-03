// src/components/checkout/OrderSuccessModal.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

interface OrderSuccessModalProps {
    isOpen: boolean;
    orderId: number;
}

const COUNTDOWN_SECONDS = 15;

export function OrderSuccessModal({ isOpen, orderId }: OrderSuccessModalProps) {
    const router = useRouter();
    const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);

    useEffect(() => {
        if (isOpen) {
            setCountdown(COUNTDOWN_SECONDS);
            const timer = setInterval(() => {
                setCountdown(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        router.push('/');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [isOpen, router]);

    const progressValue = (countdown / COUNTDOWN_SECONDS) * 100;

    return (
        <Dialog open={isOpen} onOpenChange={() => {}}>
            <DialogContent 
                className="sm:max-w-md"
                onInteractOutside={(e) => e.preventDefault()}
                hideCloseButton={true}
            >
                <DialogHeader className="items-center text-center">
                    <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
                    <DialogTitle className="font-headline text-2xl">Gracias por su preferencia</DialogTitle>
                    <DialogDescription>
                        Tu pedido ORD{String(orderId).padStart(4, '0')} ha sido confirmado.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                     <DialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
                        <Button asChild size="lg"><Link href="/orders">Ver mis pedidos</Link></Button>
                        <Button asChild variant="outline" size="lg"><Link href="/products/all">Seguir comprando</Link></Button>
                    </DialogFooter>
                    <div className="text-center text-sm text-muted-foreground space-y-2">
                        <p>Serás redirigido a la página principal en {countdown} segundos...</p>
                        <Progress value={progressValue} className="w-full h-2"/>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
