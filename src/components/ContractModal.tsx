import { X, FileText, ShieldCheck, Clock, DollarSign, CheckCircle } from 'lucide-react';

interface ContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'buy' | 'sell';
  contractData: {
    ticket: string;
    volume: number;
    price: number;
    region: string;
    standard: string;
    delivery: string;
  };
}

export function ContractModal({ isOpen, onClose, type, contractData }: ContractModalProps) {
  if (!isOpen) return null;

  const isBuy = type === 'buy';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
      <div className="w-full max-w-4xl rounded-[2rem] border border-emerald-500/20 bg-[#132019] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-emerald-400" />
              <h2 className="text-2xl font-display text-white">
                {isBuy ? 'Purchase Agreement' : 'Sales Contract'} 
              </h2>
            </div>
            <p className="mt-2 text-sm text-slate-400">
              {isBuy ? 'Carbon Credit Purchase Agreement' : 'Carbon Credit Sales Contract'} - Draft Preview
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/5 p-2 text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Contract Header */}
          <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-6">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">Contract ID</div>
                <div className="text-lg font-semibold text-white">{contractData.ticket}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">Date</div>
                <div className="text-lg font-semibold text-white">{new Date().toLocaleDateString()}</div>
              </div>
            </div>
            
            <div className="text-sm text-slate-300 leading-relaxed">
              <p className="mb-3">
                This {isBuy ? 'Purchase Agreement' : 'Sales Contract'} ("Agreement") is entered into on this date 
                between the parties for the transaction of carbon credits as specified below.
              </p>
            </div>
          </div>

          {/* Transaction Details */}
          <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-400" />
              Transaction Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-sm text-slate-400">Credit Volume</span>
                  <span className="text-sm font-semibold text-white">{contractData.volume.toLocaleString()} credits</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-sm text-slate-400">Price per Credit</span>
                  <span className="text-sm font-semibold text-white">${contractData.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-sm text-slate-400">Total Value</span>
                  <span className="text-sm font-semibold text-emerald-400">
                    ${(contractData.volume * contractData.price).toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-sm text-slate-400">Region</span>
                  <span className="text-sm font-semibold text-white">{contractData.region}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-sm text-slate-400">Standard</span>
                  <span className="text-sm font-semibold text-white">{contractData.standard}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-sm text-slate-400">Delivery</span>
                  <span className="text-sm font-semibold text-white">{contractData.delivery}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              Terms & Conditions
            </h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <p>All carbon credits must be verified and registered with {contractData.standard}</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <p>Delivery shall be completed within the specified timeframe</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <p>Payment terms: {isBuy ? '50% upfront, 50% on delivery' : '50% on confirmation, 50% on transfer'}</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <p>Both parties agree to the standard verification and transfer protocols</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-white/5 bg-[#0f1a13] p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-400" />
              Expected Timeline
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-slate-400">Contract Execution</span>
                <span className="text-sm font-semibold text-white">Immediate</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-slate-400">Verification Period</span>
                <span className="text-sm font-semibold text-white">7-14 days</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-slate-400">Credit Transfer</span>
                <span className="text-sm font-semibold text-white">Upon verification</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-400">Final Settlement</span>
                <span className="text-sm font-semibold text-white">Within 30 days</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={onClose}
              className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Save as Draft
            </button>
            <button
              onClick={onClose}
              className="flex-1 rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-[#071009] hover:bg-emerald-400 transition-colors"
            >
              {isBuy ? 'Confirm Purchase' : 'Confirm Sale'}
            </button>
          </div>

          {/* Disclaimer */}
          <div className="text-xs text-slate-500 text-center pt-4 border-t border-white/5">
            This is a draft contract preview for demonstration purposes. Final terms to be reviewed by legal counsel.
          </div>
        </div>
      </div>
    </div>
  );
}
