import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { curateContribution } from '../utils/knowledgeCurator';
import { getKnowledgeBase } from '../utils/contextEngine';
import { KnowledgeFeed } from '../components/KnowledgeFeed';
import { AIChat } from '../components/AIChat';
import { useWallet } from '../context/WalletContext';

export function Contribute() {
  const { walletAddress } = useWallet();
  const [submission, setSubmission] = useState('');
  const [status, setStatus] = useState<string>('');
  const [result, setResult] = useState<any>(null);

  const insights = useMemo(() => getKnowledgeBase(), [status]);

  async function handleSubmit() {
    if (!submission.trim()) return;
    setStatus('Scoring contribution...');
    const outcome = await curateContribution(submission, walletAddress || '');
    setResult(outcome);
    setStatus(outcome.approved ? 'Approved and added to the knowledge base.' : 'Not approved for the knowledge base.');
    setSubmission('');
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="rounded-3xl border border-white/5 bg-[#132019] p-6">
        <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Contribute</div>
        <h1 className="mt-1 text-3xl font-semibold text-white">Improve the knowledge base</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
          Research-heavy hackathons reward depth. Contributions here are AI-scored, then stored only if they meet the approval threshold.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="rounded-3xl border border-white/5 bg-[#132019] p-6">
          <h2 className="text-xl font-semibold text-white">Submit an insight</h2>
          <p className="mt-2 text-sm text-slate-400">Strong submissions are specific, cited, and practical. Example: a policy detail, a market observation, or a methodology note.</p>
          <textarea
            value={submission}
            onChange={e => setSubmission(e.target.value)}
            rows={8}
            placeholder="Write a specific carbon market, policy, or methodology insight..."
            className="mt-4 w-full rounded-2xl border border-white/10 bg-[#0f1a13] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
          <div className="mt-4 flex items-center gap-3">
            <button onClick={handleSubmit} className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-[#071009]">
              Submit for AI scoring
            </button>
            <span className="text-sm text-slate-400">{status}</span>
          </div>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-2xl border border-white/5 bg-white/5 p-4 text-sm text-slate-200"
            >
              <div className="font-semibold text-white">Score: {result.score}</div>
              <div className="mt-1">Approved: {result.approved ? 'Yes' : 'No'}</div>
              <div className="mt-1">Reason: {result.reason}</div>
            </motion.div>
          )}

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              ['Specific claim', 'Name a policy, method, market, or dataset.'],
              ['Source anchor', 'Reference the source family or report.'],
              ['Non-trivial insight', 'Say something that changes a decision.'],
              ['Research utility', 'Make it useful for a buyer, seller, or reviewer.'],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-white/5 bg-[#0f1a13] p-3">
                <div className="text-sm font-semibold text-white">{title}</div>
                <div className="mt-1 text-xs leading-5 text-slate-400">{body}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/5 bg-[#132019] p-6">
            <h3 className="text-lg font-semibold text-white">Research signals</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>Approval threshold: score ≥ 7</li>
              <li>Approved content adds to the knowledge base</li>
              <li>Wallet-linked research points increase on approval</li>
              <li>Use source names and specific claims for higher scores</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-white/5 bg-[#132019] p-6">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Current entries</div>
            <div className="mt-2 text-3xl font-semibold text-white">{insights.length}</div>
            <div className="mt-2 text-sm text-slate-400">Seeded and community-approved insights</div>
          </div>
        </div>
      </div>

      <KnowledgeFeed refreshSeed={status} />
      <AIChat walletAddress={walletAddress || ''} initialContext="Ask for help drafting a higher-quality contribution or identifying a source-worthy insight." />
    </div>
  );
}
