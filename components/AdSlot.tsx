interface AdSlotProps {
  position: 'top' | 'middle' | 'bottom';
}

export function AdSlot({ position }: AdSlotProps) {
  const heights = {
    top: 'h-24',
    middle: 'h-32',
    bottom: 'h-24',
  };

  return (
    <div className={`my-8 ${heights[position]} bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center`}>
      <div className="text-center">
        <p className="text-gray-500 font-medium">Advertisement</p>
        <p className="text-gray-400 text-sm">{position.toUpperCase()} AD SLOT</p>
      </div>
    </div>
  );
}
