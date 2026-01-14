import { ethers } from "ethers";
import POAP_ABI from "./poapAbi.json";

const CONTRACT_ADDRESS = import.meta.env.VITE_POAP_CONTRACT_ADDRESS;

// ✅ Use Sepolia RPC URL instead of default Ethereum mainnet
// You can use your own Infura/Alchemy endpoint or a public RPC
const SEPOLIA_RPC_URL = "https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID";

export function getProvider() {
  if (!window.ethereum) {
    // fallback to a static Sepolia provider if no wallet found
    return new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
  }
  // Use user's wallet connected to Sepolia
  const provider = new ethers.BrowserProvider(window.ethereum);
  return provider;
}

export async function getSigner() {
  const provider = getProvider();
  const signer = await provider.getSigner();
  return signer;
}

export async function getContract(signerOrProvider) {
  return new ethers.Contract(CONTRACT_ADDRESS, POAP_ABI, signerOrProvider);
}

export async function mintPOAP(eventName, signature) {
  try {
    const signer = await getSigner();
    const contract = await getContract(signer);
    const tx = await contract.mintPOAP(eventName, signature);
    const receipt = await tx.wait();
    console.log("POAP minted successfully on Sepolia:", receipt);
    return receipt;
  } catch (error) {
    console.error("Error minting POAP on Sepolia:", error);
    throw error;
  }
}

export async function getMyPOAPs() {
  const provider = getProvider();
  const signer = await provider.getSigner();
  const address = (await signer.getAddress()).toLowerCase();
  const contract = await getContract(provider);

  if (typeof contract.getMyPOAPs === "function") {
    try {
      const res = await contract.getMyPOAPs(address);
      return Array.isArray(res) ? res : [res];
    } catch (err) {
      try {
        const res2 = await contract.getMyPOAPs();
        return Array.isArray(res2) ? res2 : [res2];
      } catch (err2) {
        console.error("getMyPOAPs contract call failed on Sepolia:", err, err2);
      }
    }
  }

  return [];
}
