"use client";

import { Toaster as SonnerToaster, toast } from "sonner";

export { toast };

export function Toaster({ ...props }: React.ComponentPropsWithoutRef<typeof SonnerToaster>) {
  return <SonnerToaster {...props} />;
}
