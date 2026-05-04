import { useState } from 'react';
import { ArrowUpDown, Filter, Search, Eye, Download } from 'lucide-react';

interface DummyDataItem {
  id: string;
  project: string;
  developer: string;
  credits: number;
  price: number;
  region: string;
  standard: string;
  vintage: string;
  status: string;
  verification: string;
}

const dummyData: DummyDataItem[] = [
  {
    id: 'PRJ-001',
    project: 'Amazon Rainforest Reforestation',
    developer: 'GreenCarbon Solutions',
    credits: 12500,
    price: 15.80,
    region: 'Brazil',
    standard: 'Verra VCS',
    vintage: '2024',
    status: 'Available',
    verification: 'Verified'
  },
  {
    id: 'PRJ-002',
    project: 'Wind Farm Development',
    developer: 'CleanEnergy Corp',
    credits: 8500,
    price: 12.50,
    region: 'India',
    standard: 'Gold Standard',
    vintage: '2023',
    status: 'Available',
    verification: 'Verified'
  },
  {
    id: 'PRJ-003',
    project: 'Mangrove Restoration',
    developer: 'BlueCarbon Initiative',
    credits: 3200,
    price: 22.00,
    region: 'Indonesia',
    standard: 'Verra VCS',
    vintage: '2024',
    status: 'Pending',
    verification: 'In Progress'
  },
  {
    id: 'PRJ-004',
    project: 'Soil Carbon Sequestration',
    developer: 'AgriTech Partners',
    credits: 5600,
    price: 18.75,
    region: 'USA',
    standard: 'Regen Network',
    vintage: '2024',
    status: 'Available',
    verification: 'Verified'
  },
  {
    id: 'PRJ-005',
    project: 'Solar Power Installation',
    developer: 'SolarTech Global',
    credits: 9200,
    price: 11.25,
    region: 'Kenya',
    standard: 'Gold Standard',
    vintage: '2023',
    status: 'Available',
    verification: 'Verified'
  },
  {
    id: 'PRJ-006',
    project: 'Forest Conservation',
    developer: 'Nature Conservancy',
    credits: 15800,
    price: 19.50,
    region: 'Canada',
    standard: 'Verra VCS',
    vintage: '2024',
    status: 'Reserved',
    verification: 'Verified'
  },
  {
    id: 'PRJ-007',
    project: 'Biomass Energy Project',
    developer: 'BioEnergy Solutions',
    credits: 4800,
    price: 14.00,
    region: 'Germany',
    standard: 'Article 6',
    vintage: '2023',
    status: 'Available',
    verification: 'Verified'
  },
  {
    id: 'PRJ-008',
    project: 'Afforestation Program',
    developer: 'Reforest Now',
    credits: 7300,
    price: 16.80,
    region: 'Australia',
    standard: 'Verra VCS',
    vintage: '2024',
    status: 'Available',
    verification: 'In Progress'
  }
];

interface DummyDataTableProps {
  type: 'buy' | 'sell';
  onSelect?: (item: DummyDataItem) => void;
}

export function DummyDataTable({ type, onSelect }: DummyDataTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<keyof DummyDataItem>('credits');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const filteredData = dummyData.filter(item =>
    item.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.developer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.region.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedData = [...filteredData].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (sortField === 'credits' || sortField === 'price') {
      const aNum = aValue as number;
      const bNum = bValue as number;
      return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
    }
    
    const aStr = aValue as string;
    const bStr = bValue as string;
    return sortDirection === 'asc' 
      ? aStr.localeCompare(bStr)
      : bStr.localeCompare(aStr);
  });

  const handleSort = (field: keyof DummyDataItem) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available': return 'text-emerald-400 bg-emerald-400/10';
      case 'Pending': return 'text-amber-400 bg-amber-400/10';
      case 'Reserved': return 'text-blue-400 bg-blue-400/10';
      default: return 'text-slate-400 bg-slate-400/10';
    }
  };

  const getVerificationColor = (verification: string) => {
    switch (verification) {
      case 'Verified': return 'text-emerald-400';
      case 'In Progress': return 'text-amber-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="rounded-[2rem] border border-white/5 bg-[#132019] p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-semibold text-white">
            {type === 'buy' ? 'Available Carbon Credits' : 'Market Listings'}
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            {dummyData.length} projects found • Showing {sortedData.length} results
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-xl border border-white/10 bg-[#0f1a13] text-white text-sm outline-none focus:border-emerald-500/50"
            />
          </div>
          <button className="p-2 rounded-xl border border-white/10 bg-[#0f1a13] text-white hover:bg-white/10 transition-colors">
            <Filter className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
                Project ID
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
                Project Name
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
                Developer
              </th>
              <th 
                className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em] cursor-pointer hover:text-white"
                onClick={() => handleSort('credits')}
              >
                <div className="flex items-center gap-1">
                  Credits
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th 
                className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em] cursor-pointer hover:text-white"
                onClick={() => handleSort('price')}
              >
                <div className="flex items-center gap-1">
                  Price/ton
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
                Region
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
                Standard
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
                Status
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-[0.2em]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((item, index) => (
              <tr 
                key={item.id} 
                className={`border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${
                  index === 0 ? 'bg-emerald-500/5' : ''
                }`}
                onClick={() => onSelect?.(item)}
              >
                <td className="py-4 px-4">
                  <span className="text-sm font-mono text-emerald-400">{item.id}</span>
                </td>
                <td className="py-4 px-4">
                  <div>
                    <div className="text-sm font-semibold text-white">{item.project}</div>
                    <div className="text-xs text-slate-500">Vintage {item.vintage}</div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm text-slate-300">{item.developer}</div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm font-semibold text-white">{item.credits.toLocaleString()}</div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm font-semibold text-emerald-400">${item.price.toFixed(2)}</div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm text-slate-300">{item.region}</div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-sm text-slate-300">{item.standard}</div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    <span className={`text-xs ${getVerificationColor(item.verification)}`}>
                      {item.verification === 'Verified' ? '✓' : '⏳'}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <button 
                      className="p-1.5 rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle view action
                      }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button 
                      className="p-1.5 rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle download action
                      }}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-400">
        <div>
          Total credits available: <span className="text-white font-semibold">
            {sortedData.reduce((sum, item) => sum + item.credits, 0).toLocaleString()}
          </span>
        </div>
        <div>
          Average price: <span className="text-white font-semibold">
            ${(sortedData.reduce((sum, item) => sum + item.price, 0) / sortedData.length).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
