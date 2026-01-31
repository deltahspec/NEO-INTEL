
import React, { useState } from 'react';
import { AccountSummary, Transaction } from '../types';

interface AccountsViewProps {
  account: AccountSummary;
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', date: '2024-05-05 14:22', description: 'Institutional Sell EUR/USD', category: 'Trade', amount: -542.10, status: 'COMPLETED' },
  { id: 't2', date: '2024-05-05 13:45', description: 'Take Profit BTC/USD Long', category: 'Trade', amount: 1245.50, status: 'COMPLETED' },
  { id: 't3', date: '2024-05-04 18:12', description: 'Wire Transfer Inbound', category: 'Cash', amount: 50000.00, status: 'COMPLETED' },
  { id: 't4', date: '2024-05-04 09:00', description: 'System Fee - Pro Tier', category: 'Service', amount: -99.00, status: 'COMPLETED' },
  { id: 't5', date: '2024-05-03 16:30', description: 'Stop Loss XAU/USD Short', category: 'Trade', amount: -320.00, status: 'FAILED' },
];

const AccountsView: React.FC<AccountsViewProps> = ({ account }) => {
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  return (
    <div className="p-8 h-full flex gap-8 overflow-hidden">
      <div className="flex-1 flex flex-col gap-8 min-w-0">
        <div>
          <h2 className="text-2xl font-black mono text-zinc-100 uppercase tracking-tighter">Treasury & Settlements</h2>
          <p className="text-[10px] mono text-zinc-500 mt-1 uppercase">Unified ledger of institutional transactions</p>
        </div>

        <div className="flex-1 bg-zinc-900/20 border border-zinc-800/50 rounded overflow-hidden flex flex-col">
          <div className="bg-zinc-950 px-6 py-4 flex items-center justify-between border-b border-zinc-800">
             <div className="flex gap-8">
               <div className="flex flex-col">
                 <span className="text-[8px] mono text-zinc-600 uppercase">Available Settlement</span>
                 <span className="text-xs mono font-bold text-zinc-300">${account.availableCash.toLocaleString()}</span>
               </div>
               <div className="flex flex-col">
                 <span className="text-[8px] mono text-zinc-600 uppercase">Collateral Ratio</span>
                 <span className="text-xs mono font-bold text-cyan-400">142%</span>
               </div>
             </div>
             <div className="flex gap-2">
                <input type="text" placeholder="SEARCH LEDGER..." className="bg-zinc-900 border border-zinc-800 text-[9px] mono px-3 py-1.5 focus:outline-none focus:border-cyan-500/50 w-48 uppercase" />
                <button className="bg-zinc-800 hover:bg-zinc-700 text-[9px] mono px-3 py-1.5 font-bold uppercase border border-zinc-700">Export PDF</button>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-zinc-950 z-10">
                <tr className="text-[8px] mono text-zinc-600 uppercase border-b border-zinc-800">
                  <th className="px-6 py-4 text-left font-bold">Timestamp</th>
                  <th className="px-6 py-4 text-left font-bold">Narrative</th>
                  <th className="px-6 py-4 text-left font-bold">Flow Type</th>
                  <th className="px-6 py-4 text-right font-bold">Quantum</th>
                  <th className="px-6 py-4 text-right font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="text-[10px] mono">
                {MOCK_TRANSACTIONS.map(tx => (
                  <tr 
                    key={tx.id} 
                    onClick={() => setSelectedTx(tx)}
                    className={`border-b border-zinc-800/50 hover:bg-zinc-900/40 cursor-pointer transition-colors ${selectedTx?.id === tx.id ? 'bg-zinc-900/60' : ''}`}
                  >
                    <td className="px-6 py-4 text-zinc-500 whitespace-nowrap">{tx.date}</td>
                    <td className="px-6 py-4 text-zinc-200 font-bold">{tx.description}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-400 rounded-sm uppercase tracking-tighter text-[9px]">
                        {tx.category}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${tx.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {tx.amount >= 0 ? '+' : ''}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`text-[9px] font-bold ${tx.status === 'COMPLETED' ? 'text-cyan-500' : tx.status === 'PENDING' ? 'text-amber-500' : 'text-red-500'}`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Side Details Panel */}
      <div className={`w-80 bg-zinc-950 border-l border-zinc-800 p-8 flex flex-col transition-all duration-500 ${selectedTx ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 absolute right-0'}`}>
        {selectedTx && (
          <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex justify-between items-start mb-12">
               <h3 className="text-xs font-black mono text-zinc-100 uppercase tracking-widest">Transaction Insight</h3>
               <button onClick={() => setSelectedTx(null)} className="text-zinc-600 hover:text-zinc-200">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>

            <div className="space-y-8">
               <div className="flex flex-col gap-1">
                 <span className="text-[8px] mono text-zinc-600 uppercase">Amount (Net)</span>
                 <div className={`text-3xl font-black mono ${selectedTx.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                   {selectedTx.amount >= 0 ? '+' : ''}{selectedTx.amount.toLocaleString()}
                 </div>
               </div>

               <div className="grid grid-cols-1 gap-6 pt-8 border-t border-zinc-900">
                 <div>
                   <span className="text-[8px] mono text-zinc-600 uppercase">Execution ID</span>
                   <div className="text-[10px] mono text-zinc-300 uppercase">{selectedTx.id}_REF_124508</div>
                 </div>
                 <div>
                   <span className="text-[8px] mono text-zinc-600 uppercase">Asset Node</span>
                   <div className="text-[10px] mono text-zinc-300 uppercase">PRIMARY_INST_SETTLEMENT</div>
                 </div>
                 <div>
                   <span className="text-[8px] mono text-zinc-600 uppercase">Counterparty Risk</span>
                   <div className="text-[10px] mono text-cyan-500 uppercase font-bold">MINIMAL_SECURED</div>
                 </div>
               </div>

               <div className="bg-zinc-900 p-4 rounded border border-zinc-800 mt-12">
                 <span className="text-[8px] mono text-purple-400 font-bold uppercase block mb-2">Neural Summary</span>
                 <p className="text-[10px] leading-relaxed text-zinc-400 italic">"This transaction was executed by Agent_Alpha following an institutional liquidity grab in the NY session. Execution efficiency was 98.4% with minimal slippage impact."</p>
               </div>
            </div>

            <button className="mt-auto w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold mono text-[10px] uppercase border border-zinc-700 transition-all">Download Receipt</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountsView;
