import React from "react";
import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-focus-50 text-focus-500">
        <Compass size={26} />
      </div>
      <h1 className="font-display text-2xl font-semibold text-ink">
        This page took a wrong turn
      </h1>
      <p className="max-w-sm text-sm text-ink-muted">
        We couldn't find what you were looking for. Let's get you back to
        your study plan.
      </p>
      <Link to="/">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}
