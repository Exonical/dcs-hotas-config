import { ConfigureWorkspace } from '@/components/configure-workspace';

export const metadata = {
  title: 'Configure · DCS HOTAS Configurator',
};

export default function ConfigurePage() {
  return (
    <main className="min-h-screen">
      <ConfigureWorkspace />
    </main>
  );
}
