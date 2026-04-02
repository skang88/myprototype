import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Skeleton className="h-8 w-24" />
        </div>
      </header>
      <main className="flex-1 container py-8">
        <div className="space-y-4 text-center">
            <Skeleton className="h-10 w-3/4 mx-auto" />
            <Skeleton className="h-6 w-1/2 mx-auto" />
        </div>
        <div className="mt-8">
            <Skeleton className="w-full aspect-video rounded-lg" />
        </div>
      </main>
    </div>
  );
}
