import { BlockchainBlock, HoneyBatch, UserRole } from '../types';
import { INITIAL_BLOCKS } from '../data/mockData';

const BLOCKCHAIN_STORAGE_KEY = 'hiveonix_blockchain_ledger';

export class BlockchainService {
  static getLedger(): BlockchainBlock[] {
    try {
      const stored = localStorage.getItem(BLOCKCHAIN_STORAGE_KEY);
      if (stored) {
        const parsed: BlockchainBlock[] = JSON.parse(stored);
        // Ensure that blocks from INITIAL_BLOCKS for all batches are present
        const existingBlockNumbers = new Set(parsed.map((b) => b.blockNumber));
        const missingInitial = INITIAL_BLOCKS.filter((b) => !existingBlockNumbers.has(b.blockNumber));
        if (missingInitial.length > 0) {
          const merged = [...parsed, ...missingInitial].sort((a, b) => b.blockNumber - a.blockNumber);
          this.saveLedger(merged);
          return merged;
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to load stored blockchain ledger', e);
    }
    return INITIAL_BLOCKS;
  }

  static saveLedger(blocks: BlockchainBlock[]): void {
    try {
      localStorage.setItem(BLOCKCHAIN_STORAGE_KEY, JSON.stringify(blocks));
    } catch (e) {
      console.warn('Failed to save blockchain ledger to localStorage', e);
    }
  }

  static getBlocksForBatch(batchId: string, fallbackBatch?: HoneyBatch): BlockchainBlock[] {
    if (!batchId) return [];
    const ledger = this.getLedger();
    const cleanId = batchId.trim().toLowerCase();
    const matched = ledger.filter((b) => b.batchId.trim().toLowerCase() === cleanId);

    if (matched.length > 0) {
      return matched.sort((a, b) => b.blockNumber - a.blockNumber);
    }

    // If no existing blocks for this batch, generate a complete verified set
    if (fallbackBatch) {
      return this.synthesizeBatchBlocks(fallbackBatch);
    }

    return [];
  }

  static synthesizeBatchBlocks(batch: HoneyBatch): BlockchainBlock[] {
    const currentLedger = this.getLedger();
    const highestBlock = currentLedger.length > 0 ? Math.max(...currentLedger.map((b) => b.blockNumber)) : 1050;

    const b1Num = highestBlock + 1;
    const b2Num = highestBlock + 2;
    const b3Num = highestBlock + 3;
    const b4Num = highestBlock + 4;

    const b1Hash = this.generateSimpleHash(`genesis-${batch.batchId}-${batch.harvestDate}`);
    const b2Hash = this.generateSimpleHash(`lab-${batch.batchId}-${b1Hash}`);
    const b3Hash = this.generateSimpleHash(`logistics-${batch.batchId}-${b2Hash}`);
    const b4Hash = batch.blockchainHash || this.generateSimpleHash(`retail-${batch.batchId}-${b3Hash}`);

    const newBlocks: BlockchainBlock[] = [
      {
        blockNumber: b4Num,
        timestamp: `${batch.harvestDate} 18:00:00 UTC`,
        eventType: 'RETAIL_SEALED',
        batchId: batch.batchId,
        actor: 'Hiveonix Smart Packaging & QR Minting Hub',
        actorRole: 'government',
        blockHash: b4Hash,
        previousBlockHash: b3Hash,
        merkleRoot: this.generateSimpleHash(`merkle-retail-${batch.batchId}`),
        dataPayload: {
          bottleCount: batch.bottleCount,
          qrCodeEncoded: `https://hiveonix.agritech.gov.in/verify/${batch.batchId}`,
          tamperSealActive: true,
          status: batch.status,
          consensusProof: 'PASSED_PBFT_CONSENSUS',
        },
        verified: true,
      },
      {
        blockNumber: b3Num,
        timestamp: `${batch.harvestDate} 15:30:00 UTC`,
        eventType: 'LOGISTICS_TRANSFER',
        batchId: batch.batchId,
        actor: 'AgriCold Express Logistics Fleet',
        actorRole: 'logistics',
        blockHash: b3Hash,
        previousBlockHash: b2Hash,
        merkleRoot: this.generateSimpleHash(`merkle-logistics-${batch.batchId}`),
        dataPayload: {
          transitLocation: batch.currentLocation || 'Cold Storage Central Hub',
          rfidTag: `RFID-${batch.batchId.substring(4, 12)}`,
          temperatureAvg: 20.4,
          chainOfCustody: 'VERIFIED',
        },
        verified: true,
      },
      {
        blockNumber: b2Num,
        timestamp: `${batch.harvestDate} 13:15:00 UTC`,
        eventType: 'LAB_CERTIFICATION_ISSUED',
        batchId: batch.batchId,
        actor: batch.labResults?.testedByLab || 'Central Honey Testing Laboratory (NABL)',
        actorRole: 'lab',
        blockHash: b2Hash,
        previousBlockHash: b1Hash,
        merkleRoot: this.generateSimpleHash(`merkle-lab-${batch.batchId}`),
        dataPayload: {
          certificateId: batch.labResults?.labCertificateId || `NABL-CERT-${batch.batchId.substring(9)}`,
          moisture: batch.labResults?.moisturePercent || 17.0,
          hmf: batch.labResults?.hmfContentMgKg || 12.0,
          c4Sugar: batch.labResults?.c4SugarAdulterationPercent ?? 0.0,
          pollenPurity: batch.labResults?.pollenCountPurityPercent || 95.0,
          gradeStatus: batch.labResults?.status || 'passed',
        },
        verified: true,
      },
      {
        blockNumber: b1Num,
        timestamp: `${batch.harvestDate} 09:30:00 UTC`,
        eventType: 'GENESIS_BATCH_CREATED',
        batchId: batch.batchId,
        actor: `${batch.beekeeperName} (Madhukranti Portal)`,
        actorRole: 'beekeeper',
        blockHash: b1Hash,
        previousBlockHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        merkleRoot: this.generateSimpleHash(`merkle-genesis-${batch.batchId}`),
        dataPayload: {
          hiveId: batch.hiveId,
          flora: batch.honeyFloraType,
          quantityKg: batch.quantityKg,
          harvestLocation: batch.apiaryLocation,
          madhukrantiVerified: true,
        },
        verified: true,
      },
    ];

    const updated = [...newBlocks, ...currentLedger].sort((a, b) => b.blockNumber - a.blockNumber);
    this.saveLedger(updated);
    return newBlocks;
  }

  private static generateSimpleHash(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `0x${hex}${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}`;
  }

  static appendBlock(params: {
    eventType: BlockchainBlock['eventType'];
    batchId: string;
    actor: string;
    actorRole: UserRole;
    dataPayload: Record<string, any>;
  }): BlockchainBlock {
    const currentLedger = this.getLedger();
    const previousBlock = currentLedger[0];
    const previousBlockHash = previousBlock ? previousBlock.blockHash : '0x0000000000000000000000000000000000000000000000000000000000000000';
    const blockNumber = previousBlock ? previousBlock.blockNumber + 1 : 1001;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const blockHash = this.generateSimpleHash(`${blockNumber}-${params.batchId}-${timestamp}-${JSON.stringify(params.dataPayload)}`);
    const merkleRoot = this.generateSimpleHash(`merkle-${blockNumber}-${params.batchId}`);

    const newBlock: BlockchainBlock = {
      blockNumber,
      timestamp,
      eventType: params.eventType,
      batchId: params.batchId,
      actor: params.actor,
      actorRole: params.actorRole,
      blockHash,
      previousBlockHash,
      merkleRoot,
      dataPayload: params.dataPayload,
      verified: true,
    };

    const updated = [newBlock, ...currentLedger];
    this.saveLedger(updated);
    return newBlock;
  }
}

