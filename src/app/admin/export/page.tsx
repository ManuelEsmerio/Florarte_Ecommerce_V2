
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ExportPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Exportar Datos</h2>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Próximamente</CardTitle>
            </CardHeader>
            <CardContent>
                <p>La funcionalidad para exportar datos estará disponible aquí.</p>
            </CardContent>
        </Card>
    </div>
  );
}
