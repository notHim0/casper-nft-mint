import { DeployUtil, CLPublicKey } from 'casper-js-sdk';

/**
 * Creates a standard Transfer Deploy for Casper 1.x (SDK v2)
 */
export function makeTransferDeploy(
  senderPublicKeyHex: string,
  recipientPublicKeyHex: string,
  amountMotes: string,
  chainName: string
) {
  // 1. Convert Strings to CLKeys
  const senderKey = CLPublicKey.fromHex(senderPublicKeyHex);
  const recipientKey = CLPublicKey.fromHex(recipientPublicKeyHex);

  // 2. Create the Deploy Header (Params)
  const deployParams = new DeployUtil.DeployParams(senderKey, chainName);

  // 3. Create the Transfer Session
  // Args: amount, target, sourcePurse (null), id (memo)
  const session = DeployUtil.ExecutableDeployItem.newTransfer(
    amountMotes,
    recipientKey,
    null,
    1234 // Memo/Transfer ID
  );

  // 4. Create the Payment
  // Standard native transfer cost is 0.1 CSPR (100,000,000 motes)
  const payment = DeployUtil.standardPayment(100_000_000);

  // 5. Build the Deploy
  const deploy = DeployUtil.makeDeploy(deployParams, session, payment);

  // 6. Return JSON Object
  return DeployUtil.deployToJson(deploy);
}

/**
 * Compatibility wrapper.
 * In SDK v2, there is no "TransactionV1". We return the standard Deploy JSON.
 */
export function makeTransferTransaction(
  senderPublicKeyHex: string,
  recipientPublicKeyHex: string,
  amountMotes: string,
  chainName: string
) {
  // Just reuse the logic above, as v2 does not distinguish between
  // "Deploy" and "TransactionV1" like v3/Casper 2.0 does.
  return makeTransferDeploy(senderPublicKeyHex, recipientPublicKeyHex, amountMotes, chainName);
}
