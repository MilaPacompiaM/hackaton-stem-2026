interface InterestChipProps {
  name: string;
}

export default function InterestChip({ name }: InterestChipProps) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
      {name}
    </span>
  );
}
