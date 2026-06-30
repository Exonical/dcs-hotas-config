import Link from 'next/link';
import { Gamepad2, FileDown, MousePointerClick, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const FEATURES = [
  {
    icon: Gamepad2,
    title: 'Detects your HOTAS',
    description:
      'Reads buttons, axes, and hat switches live in your browser via the Gamepad API. No install required.',
  },
  {
    icon: MousePointerClick,
    title: 'Press-to-bind',
    description:
      'Click Assign, then move the control you want. The detected input is captured and mapped to the DCS action.',
  },
  {
    icon: ShieldAlert,
    title: 'Conflict aware',
    description:
      'Flags duplicate inputs on the same device and tracks how many actions you have bound.',
  },
  {
    icon: FileDown,
    title: 'Exports for DCS',
    description:
      'Generates .diff.lua files plus a step-by-step guide to drop them into your Saved Games folder.',
  },
];

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col">
      <header className="border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-6 w-6 text-primary" />
            <span className="font-semibold tracking-tight">
              DCS HOTAS Configurator
            </span>
          </div>
          <Badge variant="outline" className="hidden sm:inline-flex">
            MVP · F/A-18C · Virpil
          </Badge>
        </div>
      </header>

      <section className="container flex flex-1 flex-col items-center justify-center py-20 text-center">
        <Badge variant="secondary" className="mb-6">
          Runs entirely in your browser
        </Badge>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Build DCS control profiles{' '}
          <span className="text-primary">without the in-game menu</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          Plug in your HOTAS, walk through every bindable action, press the
          control you want, and export a profile DCS World can import directly.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/configure/">Start configuring</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/devices/">Test your controller</Link>
          </Button>
        </div>
      </section>

      <section className="container pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="bg-card/60">
              <CardHeader>
                <feature.icon className="h-6 w-6 text-primary" />
                <CardTitle className="text-base">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="container flex h-14 items-center justify-center text-sm text-muted-foreground">
          Open-source · Client-side only · Not affiliated with Eagle Dynamics
        </div>
      </footer>
    </main>
  );
}
