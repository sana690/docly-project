import { cn } from "../../lib/utils";

export default function Card({ className, children }) {
  return (
    <div className={cn("rounded-xl border border-blue-100 bg-white p-4 shadow-sm", className)}>
      {children}
    </div>
  );
}
