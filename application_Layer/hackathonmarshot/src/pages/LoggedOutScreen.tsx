import { LogIn, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface LoggedOutScreenProps {
  onReturn: () => void;
}

export default function LoggedOutScreen({ onReturn }: LoggedOutScreenProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA] p-4">
      <Card className="w-full max-w-md p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#101D35] text-white">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-[#172033]">
          Signed Out (Demo Session)
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B82]">
          Your local frontend Admin session has been cleared. In the integrated
          application, this redirects to the shared Login page.
        </p>
        <Button onClick={onReturn} className="mt-5 w-full">
          <LogIn className="h-4 w-4" />
          Return to Admin Dashboard
        </Button>
      </Card>
    </div>
  );
}
