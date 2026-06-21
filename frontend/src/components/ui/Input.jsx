import { cn } from "../../lib/utils";

export default function Input(props) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm outline-none ring-blue-200 focus:ring-2",
        props.className
      )}
    />
  );
}
