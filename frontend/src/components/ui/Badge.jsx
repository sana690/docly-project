const map = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-700",
  completed: "bg-blue-100 text-blue-800",
};

export default function Badge({ value }) {
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${map[value] || "bg-blue-100 text-blue-700"}`}>
      {value}
    </span>
  );
}
