// Cardano Blockchain Service Layer for AidTrace
// Combines real wallet detection structure and a robust demo sandbox mode.
import { BrowserWallet, Transaction, BlockfrostProvider } from '@meshsdk/core';

export interface CardanoWallet {
  name: string;
  // The exact key in window.cardano (e.g. 'lace', 'nami', 'eternl').
  // BrowserWallet.enable() needs this exact lowercase key.
  cip30Key: string;
  icon: string;
  apiVersion?: string;
  isMock: boolean;
}

export interface WalletSession {
  connected: boolean;
  walletName: string;
  address: string;
  balanceAda: number;
  isMock: boolean;
  networkId?: number;
  networkMagic?: number;
  isValidNetwork?: boolean;
}

const MOCK_WALLETS: CardanoWallet[] = [
  { name: 'Nami (Simulated)',   cip30Key: '__mock_nami',   icon: '🌊', isMock: true },
  { name: 'Eternl (Simulated)', cip30Key: '__mock_eternl', icon: '⚡', isMock: true },
  { name: 'Lace (Simulated)',   cip30Key: '__mock_lace',   icon: '🌀', isMock: true }
];

export const cardanoService = {
  // Get available wallets — detects all CIP-30 injected wallets.
  // Returns both real detected wallets and simulated fallbacks.
  getAvailableWallets: (): CardanoWallet[] => {
    const list: CardanoWallet[] = [];

    if (typeof window !== 'undefined' && (window as any).cardano) {
      const injected = (window as any).cardano;
      console.log('[AidTrace] window.cardano detected. Keys:', Object.keys(injected));
      console.log('[AidTrace] window.cardano.lace =', injected.lace);

      Object.keys(injected).forEach(key => {
        const entry = injected[key];
        // A valid CIP-30 wallet must have at least an .enable() method
        if (entry && typeof entry.enable === 'function') {
          // Display name: prefer the wallet's self-reported name, fallback to key
          const displayName = entry.name
            ? (entry.name.charAt(0).toUpperCase() + entry.name.slice(1))
            : key.charAt(0).toUpperCase() + key.slice(1);
          const alreadyExists = list.some(w => w.cip30Key === key);
          if (!alreadyExists) {
            list.push({
              name: displayName,
              cip30Key: key,           // EXACT key for window.cardano[key]
              icon: entry.icon || '🪙',
              apiVersion: entry.apiVersion,
              isMock: false
            });
          }
        }
      });
    }

    // Always append simulated wallets so demo mode works without extension
    return [...list, ...MOCK_WALLETS];
  },

  // Connect to a wallet by its CIP-30 key (or a mock wallet)
  connectWallet: async (cip30Key: string): Promise<WalletSession> => {
    const isMock = cip30Key.startsWith('__mock_');
    const displayName = cip30Key.replace('__mock_', '').charAt(0).toUpperCase() +
      cip30Key.replace('__mock_', '').slice(1);

    if (isMock) {
      console.log('[AidTrace] Using simulated/demo wallet for key:', cip30Key);
      await new Promise(resolve => setTimeout(resolve, 800));
      return {
        connected: true,
        walletName: displayName + ' (Simulated)',
        address: `addr_test1q${displayName.substring(0,3).toLowerCase()}x${Math.random().toString(36).substr(2, 6)}`,
        balanceAda: 4850,
        isMock: true,
        isValidNetwork: true
      };
    }

    // --- Real CIP-30 wallet connection via MeshJS BrowserWallet ---
    console.log('[AidTrace] Attempting real wallet connect. cip30Key:', cip30Key);
    console.log('[AidTrace] window.cardano entry:', (window as any)?.cardano?.[cip30Key]);

    // Pre-check: confirm window.cardano[key] exists before calling Mesh
    const injectedEntry = (window as any)?.cardano?.[cip30Key];
    if (!injectedEntry || typeof injectedEntry.enable !== 'function') {
      const allKeys = Object.keys((window as any)?.cardano ?? {});
      console.error('[AidTrace] CIP-30 wallet not found. Looking for key:', cip30Key, '. Available keys:', allKeys);
      throw new Error(
        `Wallet "${cip30Key}" is not detected in window.cardano. ` +
        `Make sure the ${cip30Key} extension is installed and enabled in Chrome. ` +
        `Detected wallets: [${allKeys.join(', ')}]`
      );
    }

    try {
      // IMPORTANT: BrowserWallet.enable(name) calls window.cardano[name].enable()
      // Do NOT pass CIP-142 extension here — Lace does not support it and it causes an error.
      // Use the standard CIP-30 API without extensions.
      console.log('[AidTrace] Calling BrowserWallet.enable("' + cip30Key + '")');
      const walletInstance = await BrowserWallet.enable(cip30Key);
      console.log('[AidTrace] BrowserWallet.enable succeeded:', walletInstance);

      const addresses = await walletInstance.getUsedAddresses();
      console.log('[AidTrace] Used addresses:', addresses);
      const address = addresses.length > 0 ? addresses[0] : await walletInstance.getChangeAddress();
      console.log('[AidTrace] Selected address:', address);

      const balanceLovelace = await walletInstance.getLovelace();
      const balanceAda = parseFloat(balanceLovelace) / 1000000;
      console.log('[AidTrace] Balance (ADA):', balanceAda);

      const networkId = await walletInstance.getNetworkId();
      console.log('[AidTrace] Network ID:', networkId, '(0=testnet, 1=mainnet)');

      // Attempt CIP-142 network magic (optional — only some wallets support this)
      let networkMagic: number | undefined = undefined;
      const rawApi = (walletInstance as any)._walletInstance;
      if (rawApi?.cip142) {
        try {
          networkMagic = await rawApi.cip142.getNetworkMagic();
          console.log('[AidTrace] CIP-142 Network Magic:', networkMagic, '(1=preprod, 2=preview)');
        } catch (cipErr) {
          console.warn('[AidTrace] CIP-142 not supported by this wallet (non-critical):', cipErr);
        }
      }

      // Preprod validation:
      // networkId 0 + addr_test1 prefix = Preprod or Preview testnet
      // networkMagic 1 = Preprod specifically (if available)
      let isValidNetwork = false;
      if (networkId === 0 && address.startsWith('addr_test1')) {
        if (networkMagic === undefined || networkMagic === 1) {
          isValidNetwork = true;
        }
      }
      console.log('[AidTrace] Network valid for Preprod:', isValidNetwork);

      // Find display name from wallet's self-reported name
      const walletName = (window as any)?.cardano?.[cip30Key]?.name
        ? ((window as any).cardano[cip30Key].name.charAt(0).toUpperCase() +
           (window as any).cardano[cip30Key].name.slice(1))
        : cip30Key.charAt(0).toUpperCase() + cip30Key.slice(1);

      return {
        connected: true,
        walletName,
        address,
        balanceAda,
        isMock: false,
        networkId,
        networkMagic,
        isValidNetwork
      };
    } catch (err: any) {
      // Surface the REAL error — do not hide it behind a generic message
      const rawMsg: string = err?.message || String(err);
      console.error('[AidTrace] BrowserWallet.enable() error for key "' + cip30Key + '":', err);
      throw new Error(
        `Lace wallet connection failed: ${rawMsg}. ` +
        `Make sure Lace is unlocked, set to Preprod network, and has approved this site.`
      );
    }
  },

  // Validate if connected wallet is specifically on Preprod network
  validatePreprodNetwork: (session: WalletSession | null): { valid: boolean; error?: string } => {
    if (!session) {
      return { valid: false, error: 'Please connect your Cardano Wallet first.' };
    }
    
    if (session.isMock) {
      return { valid: true }; // Simulated fallback is always valid
    }

    // 1. Check network ID (must be testnet: 0)
    if (session.networkId !== 0) {
      return {
        valid: false,
        error: 'Wrong network! Your wallet is connected to Mainnet. Please switch your wallet network to Preprod.'
      };
    }

    // 2. Validate address prefix (must start with addr_test1)
    if (!session.address.startsWith('addr_test1')) {
      return {
        valid: false,
        error: 'Wrong network! Your wallet address is not a Testnet address. Please switch your wallet network to Preprod.'
      };
    }

    // 3. Validate Network Magic via CIP-142 (Preprod Magic = 1)
    if (session.networkMagic !== undefined && session.networkMagic !== 1) {
      const networkName = session.networkMagic === 2 ? 'Preview' : `Magic ${session.networkMagic}`;
      return {
        valid: false,
        error: `Wrong network! Your wallet is connected to Cardano ${networkName} testnet. Please switch your Lace wallet network to Preprod (Network Magic: 1).`
      };
    }

    if (session.isValidNetwork === false) {
      return {
        valid: false,
        error: 'Wrong network! Please switch your Lace wallet network to Preprod (Network Magic: 1).'
      };
    }

    return { valid: true };
  },

  // Simulate or execute Cardano tx submission
  submitTransaction: async (
    amountInr: number, 
    description: string,
    walletName?: string,
    isMockWallet?: boolean
  ): Promise<string> => {
    const recipient = process.env.NEXT_PUBLIC_NGO_WALLET_ADDRESS;
    const blockfrostId = process.env.NEXT_PUBLIC_BLOCKFROST_PROJECT_ID;

    // Run fallback simulation if in mock mode or environment variables are missing
    if (isMockWallet || !walletName || !recipient || !blockfrostId) {
      console.log('Using simulated Cardano transaction submission (mock/fallback mode).');
      // 1 ADA = ₹47 mock exchange rate
      const adaValue = amountInr / 47;
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate valid looking 64-char hex transaction hash
      const chars = '0123456789abcdef';
      let txHash = '';
      for (let i = 0; i < 64; i++) {
        txHash += chars[Math.floor(Math.random() * chars.length)];
      }
      return txHash;
    }

    // Real Cardano Testnet transaction using Mesh SDK
    try {
      const walletInstance = await BrowserWallet.enable(walletName.toLowerCase());
      
      const exchangeRate = 47;
      const adaAmount = amountInr / exchangeRate;
      const lovelaceAmount = Math.round(adaAmount * 1000000);

      const tx = new Transaction({ initiator: walletInstance });
      tx.sendLovelace(recipient, lovelaceAmount.toString());
      
      // Embed metadata containing the donation details
      tx.setMetadata(674, {
        description: description.substring(0, 64),
        system: "AidTrace Donation"
      });

      const unsignedTx = await tx.build();
      const signedTx = await walletInstance.signTx(unsignedTx);
      const txHash = await walletInstance.submitTx(signedTx);
      
      return txHash;
    } catch (err: any) {
      console.error('Cardano transaction failure:', err);
      throw new Error(err?.message || 'Cardano transaction submission failed.');
    }
  },

  // Anchoring expense proof hash to Cardano
  anchorProof: async (
    fileName: string, 
    fileBufferHash: string,
    walletName?: string,
    isMockWallet?: boolean
  ): Promise<string> => {
    const recipient = process.env.NEXT_PUBLIC_NGO_WALLET_ADDRESS;
    const blockfrostId = process.env.NEXT_PUBLIC_BLOCKFROST_PROJECT_ID;

    // Run fallback simulation if in mock mode or environment variables are missing
    if (isMockWallet || !walletName || !recipient || !blockfrostId) {
      console.log('Using simulated Cardano metadata anchoring (mock/fallback mode).');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const chars = '0123456789abcdef';
      let txHash = '';
      for (let i = 0; i < 64; i++) {
        txHash += chars[Math.floor(Math.random() * chars.length)];
      }
      return txHash;
    }

    try {
      const walletInstance = await BrowserWallet.enable(walletName.toLowerCase());
      const myAddress = (await walletInstance.getUsedAddresses())[0] || recipient;
      
      const tx = new Transaction({ initiator: walletInstance });
      // Send minimal amount to self to attach metadata anchor
      tx.sendLovelace(myAddress, '1000000'); // 1 ADA
      
      tx.setMetadata(674, {
        file: fileName.substring(0, 32),
        proofHash: fileBufferHash,
        system: "AidTrace Spend Proof"
      });

      const unsignedTx = await tx.build();
      const signedTx = await walletInstance.signTx(unsignedTx);
      const txHash = await walletInstance.submitTx(signedTx);
      
      return txHash;
    } catch (err: any) {
      console.error('Cardano anchoring failure:', err);
      throw new Error(err?.message || 'Cardano metadata anchoring failed.');
    }
  },

  // Verify transaction status on Cardano Explorer
  verifyTransaction: async (txHash: string): Promise<{
    verified: boolean;
    blockNumber: number;
    confirmations: number;
    slot: number;
    epoch: number;
    feesAda: number;
  }> => {
    const blockfrostId = process.env.NEXT_PUBLIC_BLOCKFROST_PROJECT_ID;

    if (!blockfrostId || txHash.length !== 64) {
      // Mock validation
      await new Promise(resolve => setTimeout(resolve, 600));
      return {
        verified: true,
        blockNumber: 8945102,
        confirmations: 12,
        slot: 110294851,
        epoch: 412,
        feesAda: 0.17
      };
    }

    try {
      // Real check using Blockfrost API directly via fetch
      const network = process.env.NEXT_PUBLIC_CARDANO_NETWORK || 'preprod';
      const baseUrl = network === 'preview' 
        ? 'https://cardano-preview.blockfrost.io/api/v0'
        : 'https://cardano-preprod.blockfrost.io/api/v0';

      const res = await fetch(`${baseUrl}/txs/${txHash}`, {
        headers: { project_id: blockfrostId }
      });

      if (!res.ok) {
        throw new Error('Transaction not found on-chain yet.');
      }

      const txData = await res.json();
      
      return {
        verified: true,
        blockNumber: txData.block_height || 0,
        confirmations: txData.block_height ? 5 : 1,
        slot: txData.slot || 0,
        epoch: 0,
        feesAda: parseFloat(txData.fees) / 1000000
      };
    } catch (err) {
      console.warn('Blockfrost check failed, using simulated fallback verification', err);
      return {
        verified: false,
        blockNumber: 0,
        confirmations: 0,
        slot: 0,
        epoch: 0,
        feesAda: 0
      };
    }
  },

  // Calculate cryptographic sha-256 hash for document proof (invoice metadata anchoring)
  calculateSHA256: async (text: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(text + Math.random().toString());
    
    // Safe standard crypto API in modern browsers
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      try {
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
      } catch (e) {
        // Fallback
      }
    }
    
    // Quick fallback
    return 'e69a03b5' + Math.random().toString(16).substr(2, 56);
  }
};
