import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DeviceList } from '@/components/devices/device-list';
import { CaptureTester } from '@/components/devices/capture-tester';

export const metadata = {
  title: 'Controller Test · DCS HOTAS Configurator',
};

/**
 * Diagnostics page: verify the browser can see your HOTAS, watch buttons/axes
 * live, and test the press-to-bind detector before configuring a profile.
 */
export default function DevicesPage() {
  return (
    <main className="container max-w-4xl py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Controller test</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirm your HOTAS is detected and watch inputs live. Nothing here is
            saved.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <CaptureTester />
        <DeviceList />
      </div>
    </main>
  );
}
