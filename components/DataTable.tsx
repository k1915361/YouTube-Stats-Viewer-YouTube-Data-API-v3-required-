import React from 'react';
import { VideoStat, SortConfig } from '../types';
import { TableIcon } from './icons/TableIcon';

interface DataTableProps {
  headers: string[];
  data: VideoStat[];
  sortConfig: SortConfig;
  setSortConfig: React.Dispatch<React.SetStateAction<SortConfig>>;
  initialMessage?: string;
}

const SortIndicator: React.FC<{ direction?: 'ascending' | 'descending' }> = ({ direction }) => {
  if (!direction) return null;
  return direction === 'ascending' ? <span className="ml-2 opacity-70">▲</span> : <span className="ml-2 opacity-70">▼</span>;
};

export const DataTable: React.FC<DataTableProps> = ({ headers, data, sortConfig, setSortConfig, initialMessage }) => {
  if (headers.length === 0) {
    return (
      <div className="text-center py-10">
        <TableIcon className="w-16 h-16 mx-auto text-gray-500" />
        <p className="mt-4 text-text-secondary">No data to display.</p>
        <p className="text-sm text-gray-500">{initialMessage || "No results found."}</p>
      </div>
    );
  }

  const requestSort = (key: keyof VideoStat) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortDirection = (key: keyof VideoStat) => {
    if (!sortConfig) return undefined;
    return sortConfig.key === key ? sortConfig.direction : undefined;
  };
  
  const formatCell = (value: any, header: string) => {
    if (header === '단축 링크' && typeof value === 'string' && value.startsWith('http')) {
      return <a href={value} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline break-all">{value}</a>;
    }
    if (typeof value === 'number') {
      return value.toLocaleString();
    }
    return String(value);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-text-secondary">
        <thead className="text-xs text-text-primary uppercase bg-gray-700">
          <tr>
            {headers.map((header) => (
              <th 
                key={header} 
                scope="col" 
                className="px-6 py-3 cursor-pointer select-none hover:bg-gray-600 transition-colors"
                onClick={() => requestSort(header as keyof VideoStat)}
                aria-sort={getSortDirection(header as keyof VideoStat) || 'none'}
              >
                <div className="flex items-center">
                  {header}
                  <SortIndicator direction={getSortDirection(header as keyof VideoStat)} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, index) => (
              <tr key={index} className="border-b bg-surface border-gray-700 hover:bg-gray-600 transition-colors">
                {headers.map((header) => (
                  <td key={header} className="px-6 py-4">
                    {formatCell(row[header as keyof VideoStat], header)}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length} className="text-center py-10">
                <p className="text-text-secondary">No results found for your search.</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};