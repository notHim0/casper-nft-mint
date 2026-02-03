import React, { useEffect, useState } from 'react';
import { CasperServiceByJsonRPC, CLPublicKey } from 'casper-js-sdk';

const NODE_URL = '/casper-node';
const casperService = new CasperServiceByJsonRPC(NODE_URL);

// Define the Props to accept the Account Object
export const Gallery = ({
  contractHash,
  activeAccount
}: {
  contractHash: string;
  activeAccount: any;
}) => {
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const log = (msg: string) => setLogs((prev) => [...prev, msg]);

  const fetchMyNFTs = async () => {
    if (!contractHash || !activeAccount) return;

    setLoading(true);
    setLogs([]);
    setNfts([]);
    log('1. Starting Owner Scan...');

    try {
      // 1. Convert Public Key (Hex) to Account Hash (required for ownership lookup)
      // The SDK helper `toAccountHashStr()` handles the "account-hash-..." prefix logic
      const clPub = CLPublicKey.fromHex(activeAccount.public_key);
      const accountHashStr = clPub.toAccountHashStr();
      log(`2. User Account: ${accountHashStr.substring(0, 15)}...`);

      const stateRootHash = await casperService.getStateRootHash();
      const blockState = await casperService.getBlockState(stateRootHash, contractHash, []);
      const namedKeys = blockState.Contract?.namedKeys;

      // 2. Find the Ownership Dictionary ("page_0")
      // CEP-78 stores ownership in "page_0" by default
      const page0Key = namedKeys?.find((k: any) => k.name === 'page_0')?.key;

      if (!page0Key) {
        throw new Error(
          "Could not find 'page_0' dictionary. Ownership tracking might be disabled."
        );
      }
      log('3. Found Ownership Page: page_0');

      // 3. Find the Metadata Dictionary (usually metadata_cep78 for you)
      const metaKey = namedKeys?.find((k: any) => k.name.includes('metadata'))?.key;
      log(`4. Metadata Dictionary: ${metaKey}`);

      if (!metaKey) {
        console.log('no metaKey found');
        return;
      } // 4. Get the List of Token IDs owned by YOU
      log('5. Checking your balance...');
      let myTokenIds: string[] = [];

      try {
        const item = await casperService.getDictionaryItemByURef(
          stateRootHash,
          page0Key,
          accountHashStr // Look up by your Account Hash
        );

        // CEP-78 returns a list of Token Hashes/IDs for this account
        if (item?.CLValue?.data && Array.isArray(item.CLValue.data)) {
          // The data is an array of CLValues, we need to extract the strings
          myTokenIds = item.CLValue.data.map((t: any) => t.data || t);
          log(`>>> SUCCESS: Found ${myTokenIds.length} tokens!`);
        }
      } catch (e) {
        log('>>> No tokens found in page_0 (Balance is 0)');
      }

      // 5. Fetch Metadata for EACH Token ID found
      const loadedParams = [];
      for (const tokenId of myTokenIds) {
        try {
          log(`Fetching data for ID: ${tokenId.substring(0, 10)}...`);
          const item = await casperService.getDictionaryItemByURef(
            stateRootHash,
            metaKey,
            tokenId // Use the ACTUAL hash/ID we found
          );

          if (item?.CLValue?.data) {
            let metaData = item.CLValue.data;

            // Handle CEP-78 Map Format
            if (Array.isArray(metaData)) {
              const cleanObj: any = {};
              metaData.forEach((kv: any) => {
                cleanObj[kv.key] = kv.value;
              });
              metaData = cleanObj;
            }
            // Handle Raw JSON string
            else if (typeof metaData === 'string' && metaData.startsWith('{')) {
              metaData = JSON.parse(metaData);
            }

            // If data is wrapped in a "data" field (Raw Mode pattern)
            if (metaData.data && typeof metaData.data === 'string') {
              try {
                metaData = JSON.parse(metaData.data);
              } catch (e) {}
            }

            loadedParams.push({ id: tokenId, ...metaData });
          }
        } catch (e) {
          console.error('Failed to load metadata for', tokenId);
        }
      }

      setNfts(loadedParams);
    } catch (err: any) {
      log(`Error: ${err.message}`);
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMyNFTs();
  }, [contractHash, activeAccount]);

  return (
    <div style={{ marginTop: 20, padding: 20, background: '#f8f9fa', borderRadius: 8 }}>
      <h3>My Collection (Owner Scan)</h3>
      <button
        onClick={fetchMyNFTs}
        disabled={loading}
        style={{ padding: '5px 15px', cursor: 'pointer' }}>
        {loading ? 'Scanning...' : 'Refresh Gallery'}
      </button>

      {/* Logs for debugging */}
      <div
        style={{
          background: '#222',
          color: '#8f8',
          padding: 10,
          marginTop: 10,
          fontSize: 11,
          fontFamily: 'monospace',
          maxHeight: 100,
          overflow: 'auto'
        }}>
        {logs.length === 0 ? 'Ready to scan...' : logs.map((l, i) => <div key={i}>{l}</div>)}
      </div>

      <div style={{ display: 'flex', gap: 15, flexWrap: 'wrap', marginTop: 20 }}>
        {nfts.map((nft, idx) => (
          <div
            key={idx}
            style={{
              background: 'white',
              padding: 10,
              border: '1px solid #ddd',
              borderRadius: 8,
              width: 180
            }}>
            <div
              style={{
                height: 180,
                background: '#eee',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}>
              {nft.image ? (
                <img
                  src={nft.image}
                  alt="nft"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                'No Image'
              )}
            </div>
            <h4 style={{ fontSize: 14, marginBottom: 5 }}>{nft.name || 'Untitled'}</h4>
            <p style={{ fontSize: 10, color: '#666', wordBreak: 'break-all' }}>
              ID: {nft.id.substring(0, 8)}...
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
