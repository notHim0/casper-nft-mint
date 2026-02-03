// import React, { useState } from 'react';
// import { Account, BuyMeACoffee, CustomMenuItems, Section, UseClickRefHook } from './components';
// import Container from '../container';
// import { DeployUtil } from 'casper-js-sdk';
// import { makeMintDeploy } from '../../utils/mint';
// import { TransactionStatus } from '@make-software/csprclick-core-types';
// import { useClickRef } from '@make-software/csprclick-ui';

// const MY_CONTRACT_HASH = 'hash-1f4aafb544a2956d2abf3c696d83452da40a116f0b07b76f033c79f945acd638';

import React, { act, useState } from 'react';
import { useClickRef } from '@make-software/csprclick-ui';
import { makeMintDeploy } from '../../utils/mint';
import { Gallery } from '../Gallery';

const MY_CONTRACT_HASH = 'hash-e46767781541170b58a63a77ff37071fdb64f0cea1cd01dabfc7a8cf4ace8111';

export function LandingBrief() {
  const clickRef = useClickRef();
  const activeAccount = clickRef?.getActiveAccount();

  // 1. New State for User Inputs
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [status, setStatus] = useState<string>('');

  const handleMint = async () => {
    if (!activeAccount) {
      alert('Please connect your wallet first!');
      return;
    }

    // Basic Validation
    if (!name || !imageUrl) {
      alert('Please enter at least a Name and Image URL.');
      return;
    }

    try {
      setStatus('Preparing transaction...');

      // 1. Create the Object (DO NOT STRINGIFY IT)
      const metadataObject = {
        name: name,
        description: description,
        image: imageUrl
      };

      // 2. Convert to JSON String (Required for Raw Mode)
      const metadataString = JSON.stringify(metadataObject);

      // 3. Send String
      const deployJson = makeMintDeploy(
        activeAccount.public_key,
        MY_CONTRACT_HASH, // Make sure this is the NEW hash!
        metadataString
      );
      setStatus('Please sign in your wallet...');
      // @ts-ignore
      const res = await clickRef?.send(deployJson as any, activeAccount.public_key);

      if (res?.deployHash) {
        setStatus(`Success! Deploy Hash: ${res.deployHash}`);
        console.log(`Check deploy: https://testnet.cspr.live/deploy/${res.deployHash}`);
      } else {
        setStatus('Transaction cancelled.');
      }
    } catch (err: any) {
      console.error('Mint Error:', err);
      setStatus(`Error: ${err.message}`);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1>Mint Your NFT</h1>

      {!activeAccount ? (
        <p>👆 Connect wallet to start</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left' }}>
          {/* Input Fields */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              NFT Name
            </label>
            <input
              type="text"
              placeholder="e.g. Cosmic Cat #1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '16px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Description
            </label>
            <textarea
              placeholder="e.g. A rare cat from outer space."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '16px', height: '80px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Image URL
            </label>
            <input
              type="text"
              placeholder="e.g. https://ipfs.io/ipfs/..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '16px' }}
            />
            <small style={{ color: '#666' }}>Tip: Use an IPFS link or any public image URL.</small>
          </div>

          {/* Mint Button */}
          <button
            onClick={handleMint}
            style={{
              marginTop: '20px',
              padding: '15px',
              fontSize: '18px',
              cursor: 'pointer',
              backgroundColor: '#001242',
              color: 'white',
              border: 'none',
              borderRadius: '8px'
            }}>
            Mint Now (4 CSPR)
          </button>
        </div>
      )}

      {/* Status Box */}
      {status && (
        <div
          style={{
            marginTop: '30px',
            padding: '15px',
            background: '#f5f5f5',
            border: '1px solid #ddd',
            borderRadius: '5px',
            wordBreak: 'break-all'
          }}>
          <strong>Status:</strong> {status}
        </div>
      )}
      <Gallery contractHash={MY_CONTRACT_HASH} activeAccount={activeAccount} />
    </div>
  );
}

// import React, { useState } from 'react';
// import { useClickRef } from '@make-software/csprclick-ui';
// import { makeMintDeploy } from '../../utils/mint';

// // Ensure this matches the hash you got from the explorer!
// const MY_CONTRACT_HASH = 'hash-e46767781541170b58a63a77ff37071fdb64f0cea1cd01dabfc7a8cf4ace8111';

// export function LandingBrief() {
//   const clickRef = useClickRef();
//   const activeAccount = clickRef?.getActiveAccount();
//   const [status, setStatus] = useState('');

//   const handleMint = async () => {
//     if (!activeAccount) return;

//     try {
//       setStatus('Preparing transaction...');

//       // 1. Create the Deploy using the new library
//       // We pass the raw string/URL as metadata
//       const deployJson = makeMintDeploy(
//         activeAccount.public_key,
//         MY_CONTRACT_HASH,
//         JSON.stringify({
//           name: 'My NFT',
//           image:
//             'https://rose-gentle-earthworm-349.mypinata.cloud/ipfs/bafybeiecdyvhysuo5qx3znsiqtdklxrtwvmqzqz4pypaxb66c3wic664pm'
//         })
//       );

//       // 2. Send to Wallet
//       setStatus('Please sign in wallet...');
//       const res = await clickRef.send(deployJson as any, activeAccount.public_key);

//       if (res?.deployHash) {
//         setStatus(`Success! Hash: ${res.deployHash}`);
//       } else {
//         setStatus('Transaction cancelled.');
//       }
//     } catch (err: any) {
//       console.error(err);
//       setStatus('Error: ' + err.message);
//     }
//   };

//   return (
//     <div style={{ padding: 40, textAlign: 'center' }}>
//       <h1>Casper NFT Minter</h1>
//       {/* <ClickUI /> is handled in index.tsx */}

//       {activeAccount ? (
//         <div>
//           <p>Connected: {activeAccount.public_key.slice(0, 10)}...</p>
//           <button onClick={handleMint} style={{ padding: '10px 20px' }}>
//             Mint with CEP-78 Client
//           </button>
//         </div>
//       ) : (
//         <p>Please connect your wallet.</p>
//       )}

//       <p style={{ marginTop: 20 }}>{status}</p>
//     </div>
//   );
// }
