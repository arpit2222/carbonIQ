import { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Filter, 
  TrendingUp, 
  Users, 
  FileText, 
  BarChart3, 
  Globe,
  Award,
  Clock,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { ResearchScoreBadge } from '../components/ResearchScoreBadge';
import { KnowledgeFeed } from '../components/KnowledgeFeed';

interface ResearchItem {
  id: string;
  title: string;
  category: string;
  authors: string[];
  summary: string;
  score: number;
  date: string;
  source: string;
  methodology: string;
  impact: string;
  citations: number;
  status: 'published' | 'in-review' | 'draft';
}

const researchData: ResearchItem[] = [
  {
    id: 'R-001',
    title: 'IPCC Tier 1 Methodology for Forest Carbon Estimation',
    category: 'Methodology',
    authors: ['IPCC Working Group', 'UNFCCC'],
    summary: 'Comprehensive framework for estimating carbon sequestration in forest ecosystems using standardized biomass factors and carbon fraction calculations.',
    score: 95,
    date: '2024-03-15',
    source: 'IPCC Guidelines',
    methodology: 'Tier 1 Default Factors',
    impact: 'High - Foundation for most forest carbon projects',
    citations: 1247,
    status: 'published'
  },
  {
    id: 'R-002',
    title: 'Market Analysis: Voluntary Carbon Credit Pricing Trends 2020-2024',
    category: 'Market Intelligence',
    authors: ['Carbon Market Analyst Team'],
    summary: 'Analysis of pricing trends across major voluntary carbon markets, including regional variations and project type premiums.',
    score: 88,
    date: '2024-02-28',
    source: 'Market Research Report',
    methodology: 'Statistical Analysis',
    impact: 'Medium - Guides pricing strategies',
    citations: 342,
    status: 'published'
  },
  {
    id: 'R-003',
    title: 'Blockchain Integration for Carbon Credit Registry Systems',
    category: 'Technology',
    authors: ['Climate Tech Research Lab'],
    summary: 'Evaluation of blockchain-based solutions for carbon credit registries, focusing on transparency, scalability, and verification efficiency.',
    score: 82,
    date: '2024-01-20',
    source: 'Technical Whitepaper',
    methodology: 'Case Study Analysis',
    impact: 'Medium - Emerging technology trend',
    citations: 156,
    status: 'published'
  },
  {
    id: 'R-004',
    title: 'AI-Powered Verification: Machine Learning for Carbon Project Assessment',
    category: 'Innovation',
    authors: ['AI Climate Research Group'],
    summary: 'Investigation of machine learning applications in automating carbon project verification, including remote sensing and predictive modeling.',
    score: 79,
    date: '2024-04-10',
    source: 'Research Paper',
    methodology: 'Experimental Study',
    impact: 'High - Future verification methods',
    citations: 89,
    status: 'in-review'
  },
  {
    id: 'R-005',
    title: 'Co-Benefits Quantification in Carbon Projects: Biodiversity Metrics',
    category: 'Methodology',
    authors: ['Biodiversity Research Institute'],
    summary: 'Framework for measuring and valuing biodiversity co-benefits in carbon projects, including habitat restoration and species protection metrics.',
    score: 91,
    date: '2024-03-05',
    source: 'Scientific Publication',
    methodology: 'Field Studies + Statistical Analysis',
    impact: 'High - Expands project value proposition',
    citations: 567,
    status: 'published'
  },
  {
    id: 'R-006',
    title: 'Regional Carbon Market Integration: ASEAN Case Study',
    category: 'Policy',
    authors: ['Regional Climate Policy Center'],
    summary: 'Analysis of carbon market integration opportunities and challenges in ASEAN countries, including regulatory harmonization and cross-border mechanisms.',
    score: 76,
    date: '2024-02-15',
    source: 'Policy Brief',
    methodology: 'Policy Analysis',
    impact: 'Medium - Regional market development',
    citations: 234,
    status: 'published'
  }
];

const categories = [
  { name: 'Methodology', icon: BookOpen, count: 2 },
  { name: 'Market Intelligence', icon: BarChart3, count: 1 },
  { name: 'Technology', icon: Globe, count: 1 },
  { name: 'Innovation', icon: TrendingUp, count: 1 },
  { name: 'Policy', icon: FileText, count: 1 }
];

const metrics = [
  { label: 'Total Research Items', value: '156', icon: BookOpen },
  { label: 'Active Contributors', value: '48', icon: Users },
  { label: 'Average Score', value: '84.2', icon: Award },
  { label: 'Total Citations', value: '3,847', icon: TrendingUp }
];

export function ResearchHub() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<ResearchItem | null>(null);

  const filteredResearch = researchData.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.authors.some(author => author.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'text-emerald-400 bg-emerald-400/10';
      case 'in-review': return 'text-amber-400 bg-amber-400/10';
      case 'draft': return 'text-slate-400 bg-slate-400/10';
      default: return 'text-slate-400 bg-slate-400/10';
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="rounded-[2rem] border border-emerald-500/15 bg-[#132019] p-6 shadow-xl shadow-black/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 p-3">
            <BookOpen className="h-6 w-6 text-emerald-300" />
          </div>
          <div>
            <h1 className="text-3xl font-display text-white">Research Hub</h1>
            <p className="text-sm text-slate-300">Comprehensive research database for carbon credit intelligence</p>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {metrics.map((metric, index) => (
            <div key={index} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-4">
              <div className="flex items-center gap-2">
                <metric.icon className="h-4 w-4 text-emerald-400" />
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{metric.label}</div>
              </div>
              <div className="mt-2 text-xl font-bold text-white">{metric.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-[2rem] border border-white/5 bg-[#132019] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search research..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 rounded-xl border border-white/10 bg-[#0f1a13] text-white text-sm outline-none focus:border-emerald-500/50 w-64"
              />
            </div>
            <button className="p-2 rounded-xl border border-white/10 bg-[#0f1a13] text-white hover:bg-white/10 transition-colors">
              <Filter className="h-4 w-4" />
            </button>
          </div>
          <div className="text-sm text-slate-400">
            {filteredResearch.length} results found
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              selectedCategory === 'All' 
                ? 'bg-emerald-500 text-[#071009]' 
                : 'border border-white/10 bg-white/5 text-white hover:bg-white/10'
            }`}
          >
            All ({researchData.length})
          </button>
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => setSelectedCategory(category.name)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                selectedCategory === category.name 
                  ? 'bg-emerald-500 text-[#071009]' 
                  : 'border border-white/10 bg-white/5 text-white hover:bg-white/10'
              }`}
            >
              <category.icon className="h-3.5 w-3.5" />
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* Research Items Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {filteredResearch.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="rounded-[2rem] border border-white/5 bg-[#132019] p-6 cursor-pointer hover:bg-[#1a2a1f] transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-emerald-400">{item.id}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    <ResearchScoreBadge score={item.score} />
                  </div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-emerald-300 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                    <Clock className="h-3 w-3" />
                    {item.date}
                    <span>•</span>
                    <span>{item.category}</span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-4 line-clamp-2">
                {item.summary}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {item.authors.length} authors
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {item.citations} citations
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {item.methodology}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Detail Panel */}
        {selectedItem && (
          <div className="rounded-[2rem] border border-white/5 bg-[#132019] p-6 sticky top-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-mono text-emerald-400">{selectedItem.id}</span>
                  <ResearchScoreBadge score={selectedItem.score} />
                </div>
                <h3 className="text-lg font-semibold text-white">{selectedItem.title}</h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">Authors</div>
                <div className="text-white">{selectedItem.authors.join(', ')}</div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">Summary</div>
                <div className="text-slate-300 leading-relaxed">{selectedItem.summary}</div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">Methodology</div>
                <div className="text-white">{selectedItem.methodology}</div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">Impact Assessment</div>
                <div className="text-slate-300">{selectedItem.impact}</div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">Source</div>
                <div className="flex items-center gap-2">
                  <span className="text-white">{selectedItem.source}</span>
                  <ExternalLink className="h-3 w-3 text-slate-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Citations</div>
                  <div className="text-lg font-semibold text-emerald-400">{selectedItem.citations}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Research Score</div>
                  <div className="text-lg font-semibold text-emerald-400">{selectedItem.score}</div>
                </div>
              </div>

              <button className="w-full mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors">
                View Full Research Paper
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Knowledge Feed Integration */}
      <div className="rounded-[2rem] border border-white/5 bg-[#132019] p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Community Contributions</h2>
        <KnowledgeFeed />
      </div>
    </div>
  );
}
