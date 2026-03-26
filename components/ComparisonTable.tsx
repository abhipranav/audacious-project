import { ComparisonPage, ComparisonItem } from '../types';

interface ComparisonTableProps {
  items: ComparisonItem[];
  tableData: {
    feature: string;
    [key: string]: string | boolean;
  }[];
}

export function ComparisonTable({ items, tableData }: ComparisonTableProps) {
  const itemKeys = items.map((_, idx) => `option${idx + 1}`);

  const renderCell = (value: string | boolean): string => {
    if (typeof value === 'boolean') {
      return value ? '✓' : '✗';
    }
    return value;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">
              Feature
            </th>
            {items.map((item, idx) => (
              <th
                key={idx}
                className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700 min-w-[140px]"
              >
                {item.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
            >
              <td className="border border-gray-300 px-4 py-3 font-medium text-gray-700">
                {row.feature}
              </td>
              {itemKeys.map((key, colIdx) => (
                <td
                  key={colIdx}
                  className="border border-gray-300 px-4 py-3 text-gray-600"
                >
                  {renderCell(row[key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
