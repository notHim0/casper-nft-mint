import { CEP78Client } from 'casper-cep78-js-client';
import { DeployUtil, CLPublicKey } from 'casper-js-sdk';

const NODE_URL = 'https://rpc.testnet.casper.network';

export const makeMintDeploy = (
  activePublicKeyHex: string,
  contractHash: string,
  metadataString: string
) => {
  const cc = new CEP78Client(NODE_URL, 'casper-test');
  cc.setContractHash(contractHash);

  // FIX: Using the structure from YOUR documentation
  const mintArgs = {
    owner: CLPublicKey.fromHex(activePublicKeyHex),
    // CHANGE 1: Use 'tokenMetaData' instead of 'meta'
    meta: {
      // Since we are in RAW mode (Kind 2), we put the string in 'data'
      data: metadataString
    },
    collectionName: 'Gallery_Final' // Match the deploy name!
  };

  const deploy = cc.mint(
    mintArgs,
    { useSessionCode: false },
    '5000000000',
    CLPublicKey.fromHex(activePublicKeyHex)
  );

  const json = DeployUtil.deployToJson(deploy);
  return json.deploy || json;
};
