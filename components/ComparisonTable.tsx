import { Product } from '../types/sparkcompare';

interface ComparisonTableProps {
  // New interface
  products?: Product[];
  features?: string[];
  comparisonId?: string;
  // Legacy interface (for backward compatibility)
  items?: {
    name: string;
    [key: string]: any;
  }[];
  tableData?: {
    feature: string;
    [key: string]: string | boolean;
  }[];
}

export function ComparisonTable({ products, features, items, tableData }: ComparisonTableProps) {
  // Support both new and legacy props
  const displayProducts = products || [];
  const displayItems = items || [];
  
  // Generate dynamic table data from products if no tableData provided
  const generateTableData = () => {
    if (tableData) return tableData;
    if (displayProducts.length === 0) return [];
    
    const data = [];
    
    // Price row
    data.push({
      feature: 'Price',
      ...displayProducts.reduce((acc, p, idx) => ({
        ...acc,
        [`option${idx + 1}`]: `$${p.price_usd}`
      }), {})
    });
    
    // Rating row
    data.push({
      feature: 'Rating',
      ...displayProducts.reduce((acc, p, idx) => ({
        ...acc,
        [`option${idx + 1}`]: p.rating ? `${p.rating}★` : 'N/A'
      }), {})
    });
    
    // Brand row
    data.push({
      feature: 'Brand',
      ...displayProducts.reduce((acc, p, idx) => ({
        ...acc,
        [`option${idx + 1}`]: p.brand || 'Unknown'
      }), {})
    });
    
    // Availability row
    data.push({
      feature: 'Availability',
      ...displayProducts.reduce((acc, p, idx) => ({
        ...acc,
        [`option${idx + 1}`]: p.availability_status === 'in_stock' ? 'In Stock' : 'Out of Stock'
      }), {})
    });
    
    return data;
  };
  
  const displayTableData = generateTableData() as Array<{
    feature: string;
    [key: string]: string | boolean;
  }>;
  const displayItemKeys = displayItems.length > 0 
    ? displayItems.map((_, idx) => `option${idx + 1}`)
    : displayProducts.map((_, idx) => `option${idx + 1}`);
  
  const getItemName = (idx: number) => {
    if (displayItems.length > 0) {
      return displayItems[idx]?.name || '';
    }
    return displayProducts[idx]?.title || '';
  };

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
            {displayItems.map((item, idx) => (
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
          {displayTableData.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
            >
              <td className="border border-gray-300 px-4 py-3 font-medium text-gray-700">
                {row.feature}
              </td>
              {displayItemKeys.map((key: string, colIdx: number) => (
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
