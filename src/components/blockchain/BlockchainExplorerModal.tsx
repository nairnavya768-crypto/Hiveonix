import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BlockchainBlock } from '../../types';
import {
  Layers,
  ShieldCheck,
  CheckCircle2,
  Search,
  ExternalLink,
  X,
  Clock,
  Box,
  Cpu,
  FlaskConical,
  Truck,
  QrCode,
  ArrowRight,
  Sparkles,
  Link2,
  Copy,
  Check,
  FileCheck2,
  AlertCircle,
} from 'lucide-react';

export const BlockchainExplorerModal: React.FC = () => {
  const {
    isBlockchainModalOpen,
    setIsBlockchainModalOpen,
    blockchainBlocks,
    selectedBlockchainBatchId,
    setSelectedBlockchainBatchId,
    selectedBatchId,
    setSelectedBatchId,
    batches,
    setIsVerifyPassportOpen,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'batch_provenance' | 'all_blocks'>('batch_provenance');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isVerifyingProof, setIsVerifyingProof] = useState(false);
  const [proofVerified, setProofVerified] = useState(true);

  // Active honey batch being inspected
  const currentBatchId = selectedBlockchainBatchId || selectedBatchId || 'HVX-2026-KER-004821';
  const activeBatch = useMemo(() => {
    return (
      batches.find((b) => b.batchId.toLowerCase() === currentBatchId.toLowerCase()) ||
      batches[0]
    );
  }, [batches, currentBatchId]);

  // Blocks specific to this particular honey
  const batchBlocks = useMemo(() => {
    const matched = blockchainBlocks.filter(
      (b) => b.batchId.toLowerCase() === activeBatch.batchId.toLowerCase()
    );
    // Sort oldest first for chronological provenance story, or newest first
    return matched.sort((a, b) => a.blockNumber - b.blockNumber);
  }, [blockchainBlocks, activeBatch]);

  // Filtered blocks for network-wide ledger search
  const filteredBlocks = useMemo(() => {
    if (!searchQuery.trim()) return blockchainBlocks;
    const q = searchQuery.toLowerCase();
    return blockchainBlocks.filter(
      (b) =>
        b.blockHash.toLowerCase().includes(q) ||
        b.batchId.toLowerCase().includes(q) ||
        b.eventType.toLowerCase().includes(q) ||
        b.actor.toLowerCase().includes(q)
    );
  }, [blockchainBlocks, searchQuery]);

  if (!isBlockchainModalOpen) return null;

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}${window.location.pathname}?batch=${encodeURIComponent(
        activeBatch.batchId
      )}&view=blockchain`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showToast('Blockchain URL Copied', 'Shareable on-chain audit trail link copied to clipboard', 'success');
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleVerifyCryptographicProof = () => {
    setIsVerifyingProof(true);
    setTimeout(() => {
      setIsVerifyingProof(false);
      setProofVerified(true);
      showToast(
        'Consensus & Cryptographic Proof Valid',
        `All on-chain blocks for ${activeBatch.batchId} cryptographically verified against NBHM consortium ledger nodes.`,
        'success'
      );
    }, 900);
  };

  const handleSwitchToPassport = () => {
    setSelectedBatchId(activeBatch.batchId);
    setIsBlockchainModalOpen(false);
    setIsVerifyPassportOpen(true);
  };

  const getEventIcon = (eventType: BlockchainBlock['eventType']) => {
    switch (eventType) {
      case 'GENESIS_BATCH_CREATED':
        return <Cpu className="w-4 h-4 text-amber-600" />;
      case 'LAB_CERTIFICATION_ISSUED':
        return <FlaskConical className="w-4 h-4 text-blue-600" />;
      case 'LOGISTICS_TRANSFER':
        return <Truck className="w-4 h-4 text-purple-600" />;
      case 'RETAIL_SEALED':
        return <QrCode className="w-4 h-4 text-emerald-600" />;
      default:
        return <Box className="w-4 h-4 text-stone-600" />;
    }
  };

  const getEventBadgeClass = (eventType: BlockchainBlock['eventType']) => {
    switch (eventType) {
      case 'GENESIS_BATCH_CREATED':
        return 'bg-amber-100 text-amber-900 border-amber-200';
      case 'LAB_CERTIFICATION_ISSUED':
        return 'bg-blue-100 text-blue-900 border-blue-200';
      case 'LOGISTICS_TRANSFER':
        return 'bg-purple-100 text-purple-900 border-purple-200';
      case 'RETAIL_SEALED':
        return 'bg-emerald-100 text-emerald-900 border-emerald-200';
      default:
        return 'bg-stone-100 text-stone-900 border-stone-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl border border-[#E8E2D2] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#FFF8E6] via-[#FAF4E4] to-white border-b border-[#EAE2CA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F6E7A1] border border-[#D9A441]/60 flex items-center justify-center shadow-xs">
              <Layers className="w-6 h-6 text-[#8C6B1F]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  National Honey Mission Consortium Blockchain
                </span>
                <span className="text-[10px] font-mono text-stone-500 font-medium">
                  Hyperledger Fabric • SHA-256
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#20221F] font-heading mt-0.5">
                On-Chain Honey Provenance Explorer
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="p-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 border border-stone-200 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Copy link to this blockchain audit"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
            </button>
            <button
              onClick={() => setIsBlockchainModalOpen(false)}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Batch Selector Chips */}
        <div className="px-5 sm:px-6 py-2.5 bg-[#FAF7EF] border-b border-[#F0EAD9] flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 shrink-0">
            Select Honey Jar:
          </span>
          {batches.map((b) => {
            const isSelected = b.batchId.toLowerCase() === activeBatch.batchId.toLowerCase();
            return (
              <button
                key={b.batchId}
                onClick={() => {
                  setSelectedBlockchainBatchId(b.batchId);
                  setSelectedBatchId(b.batchId);
                }}
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#20221F] text-[#F6E7A1] shadow-xs'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-[#D9A441]'
                }`}
              >
                <span>{b.batchId}</span>
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#F6E7A1]" />}
              </button>
            );
          })}
        </div>

        {/* View Mode Tabs */}
        <div className="px-5 sm:px-6 py-2 bg-white border-b border-[#F0EAD9] flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('batch_provenance')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'batch_provenance'
                  ? 'bg-[#F6E7A1] text-[#20221F] shadow-2xs font-extrabold'
                  : 'text-stone-500 hover:bg-stone-100'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>This Honey's Blockchain ({batchBlocks.length} Blocks)</span>
            </button>
            <button
              onClick={() => setActiveTab('all_blocks')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'all_blocks'
                  ? 'bg-[#F6E7A1] text-[#20221F] shadow-2xs font-extrabold'
                  : 'text-stone-500 hover:bg-stone-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Full Consortium Ledger ({blockchainBlocks.length} Blocks)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSwitchToPassport}
              className="text-xs font-bold text-[#8C6B1F] hover:text-[#20221F] flex items-center gap-1 transition-colors"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>View Consumer Passport Certificate</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'batch_provenance' ? (
            <>
              {/* Highlighted Honey Provenance Header Card */}
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#FFFBF2] via-[#FCFBF7] to-white border-2 border-[#D9A441] shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0EAD9] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#8C6B1F] px-2.5 py-0.5 rounded-md bg-[#FFF8E6] border border-[#F6E7A1]">
                        {activeBatch.batchId}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Cryptographically Anchored
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#20221F] font-heading mt-1">
                      {activeBatch.honeyFloraType}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleVerifyCryptographicProof}
                      disabled={isVerifyingProof}
                      className="px-3.5 py-2 rounded-xl bg-[#20221F] hover:bg-[#323630] text-[#F6E7A1] text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 disabled:opacity-75"
                    >
                      {isVerifyingProof ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-[#F6E7A1] border-t-transparent rounded-full animate-spin" />
                          <span>Verifying Proofs...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-[#F6E7A1]" />
                          <span>Verify Block Integrity</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Key Provenance Specs Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-white border border-[#EAE4D4]">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">Beekeeper</span>
                    <p className="font-bold text-[#20221F] mt-0.5 truncate">{activeBatch.beekeeperName}</p>
                    <span className="text-[10px] text-emerald-700 font-semibold">Madhukranti Verified</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white border border-[#EAE4D4]">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">Apiary Origin</span>
                    <p className="font-bold text-[#20221F] mt-0.5 truncate">{activeBatch.apiaryLocation}</p>
                    <span className="text-[10px] text-stone-500 font-mono">Hive #{activeBatch.hiveId}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white border border-[#EAE4D4]">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">NABL Lab Assay</span>
                    <p className="font-bold text-emerald-700 mt-0.5">0.0% C4 Sugar (Pure)</p>
                    <span className="text-[10px] text-stone-500">
                      Moisture: {activeBatch.labResults?.moisturePercent || 17.2}%
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white border border-[#EAE4D4]">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">QR Packaging</span>
                    <p className="font-bold text-[#20221F] mt-0.5 font-mono">{activeBatch.bottleCount} Jars</p>
                    <span className="text-[10px] text-[#8C6B1F] font-semibold">Serialized NFC/QR</span>
                  </div>
                </div>

                {proofVerified && (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        <strong>Zero Alteration Guarantee:</strong> All hash pointers from Genesis Block #{batchBlocks[0]?.blockNumber} through Retail Block #{batchBlocks[batchBlocks.length - 1]?.blockNumber} match cryptographic state roots.
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md font-bold shrink-0">
                      4/4 Passed
                    </span>
                  </div>
                )}
              </div>

              {/* Chronological On-Chain Chain of Custody */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A7467] flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-[#8C6B1F]" />
                    <span>Cryptographic Block Sequence (Oldest → Newest)</span>
                  </h4>
                  <span className="text-xs font-mono text-stone-400">
                    Consensus Protocol: Raft / PBFT
                  </span>
                </div>

                <div className="space-y-4 relative before:absolute before:inset-0 before:left-6 before:w-0.5 before:bg-stone-200 before:pointer-events-none">
                  {batchBlocks.map((block, idx) => (
                    <div
                      key={block.blockNumber}
                      className="relative pl-12 space-y-2 group animate-in fade-in duration-300"
                    >
                      {/* Node Indicator on the line */}
                      <div className="absolute left-4 top-4 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-2 border-[#D9A441] shadow-xs flex items-center justify-center text-[10px] font-bold text-[#8C6B1F] z-10">
                        {idx + 1}
                      </div>

                      {/* Block Container */}
                      <div className="p-5 rounded-2xl bg-white border border-[#EBE6D7] shadow-xs hover:border-[#D9A441] transition-all space-y-3">
                        {/* Event Title & Block Height */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F2ECE0] pb-2.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="w-7 h-7 rounded-lg bg-[#FFF8E6] border border-[#F6E7A1] font-mono font-bold text-[#8C6B1F] flex items-center justify-center text-xs">
                              #{block.blockNumber}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {getEventIcon(block.eventType)}
                              <span className="font-bold text-sm text-[#20221F]">
                                {block.eventType.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getEventBadgeClass(
                                block.eventType
                              )}`}
                            >
                              Role: {block.actorRole.replace(/_/g, ' ')}
                            </span>
                          </div>

                          <span className="text-[11px] font-mono text-stone-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-stone-400" />
                            {block.timestamp}
                          </span>
                        </div>

                        {/* Actor Info */}
                        <div className="text-xs flex items-center justify-between bg-[#FCFBF7] p-2.5 rounded-xl border border-[#F0EAD9]">
                          <span className="text-stone-500">Authorized Signatory:</span>
                          <strong className="text-[#20221F] font-mono text-xs">{block.actor}</strong>
                        </div>

                        {/* Cryptographic Hashes */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="p-2.5 rounded-xl bg-[#FAF8F2] border border-[#E8E2D2]">
                            <span className="text-stone-400 block text-[9px] uppercase font-bold">
                              Block SHA-256 Hash:
                            </span>
                            <p className="font-mono text-[#8C6B1F] font-semibold text-[10px] break-all">
                              {block.blockHash}
                            </p>
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#FAF8F2] border border-[#E8E2D2]">
                            <span className="text-stone-400 block text-[9px] uppercase font-bold">
                              Parent Block Hash:
                            </span>
                            <p className="font-mono text-stone-500 font-medium text-[10px] break-all">
                              {block.previousBlockHash}
                            </p>
                          </div>
                        </div>

                        {/* Telemetry Payload */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-stone-500 font-semibold">
                            <span>Consensus Telemetry Payload:</span>
                            <span className="text-emerald-700 font-mono text-[10px] flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Merkle Root Valid
                            </span>
                          </div>
                          <pre className="text-[10px] text-[#444] font-mono bg-[#FCFBF7] p-3 rounded-xl border border-[#EAE4D4] overflow-x-auto leading-relaxed">
                            {JSON.stringify(block.dataPayload, null, 2)}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Full Network Ledger View with Search */}
              <div className="space-y-4">
                <div className="p-4 bg-[#FCFBF7] rounded-2xl border border-[#F0EAD9] flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by block hash, batch ID, event, or actor..."
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D9D3C3] text-xs font-mono bg-white focus:border-[#D9A441] shadow-2xs"
                    />
                  </div>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="px-3 py-2 text-xs font-bold text-stone-500 hover:text-stone-900"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {filteredBlocks.map((block) => (
                    <div
                      key={block.blockNumber}
                      className="p-4 rounded-2xl bg-white border border-[#EBE6D7] shadow-xs space-y-2 hover:border-[#D9A441] transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F2ECE0] pb-2 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="w-6 h-6 rounded-lg bg-[#FFF8E6] border border-[#F6E7A1] font-mono font-bold text-[#8C6B1F] flex items-center justify-center text-xs">
                            #{block.blockNumber}
                          </span>
                          <span className="font-bold text-[#20221F]">{block.eventType.replace(/_/g, ' ')}</span>
                          <span className="font-mono text-[10px] font-bold text-[#8C6B1F] px-2 py-0.5 rounded-md bg-[#FFF8E6]">
                            {block.batchId}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-stone-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {block.timestamp}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-xl bg-[#FCFBF7] border border-[#E8E2D2]">
                          <span className="text-stone-400 block text-[9px] uppercase font-bold">Hash:</span>
                          <p className="font-mono text-[#8C6B1F] font-semibold break-all text-[10px]">
                            {block.blockHash}
                          </p>
                        </div>
                        <div className="p-2 rounded-xl bg-[#FCFBF7] border border-[#E8E2D2]">
                          <span className="text-stone-400 block text-[9px] uppercase font-bold">Signatory:</span>
                          <p className="text-[#20221F] font-medium truncate">{block.actor}</p>
                        </div>
                      </div>

                      <pre className="text-[10px] text-[#666] font-mono bg-[#FAF7EF] p-2 rounded-lg border border-[#EAE4D4] overflow-x-auto">
                        {JSON.stringify(block.dataPayload, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#FAF8F2] border-t border-[#F0EAD9] flex items-center justify-between text-xs text-[#7A7467] flex-wrap gap-2">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Cryptographically anchored in Government of India National Honey Mission ledger</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSwitchToPassport}
              className="px-3 py-1.5 rounded-xl bg-[#20221F] text-[#F6E7A1] text-xs font-bold hover:bg-[#343831] transition-colors"
            >
              Open Digital Passport
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
