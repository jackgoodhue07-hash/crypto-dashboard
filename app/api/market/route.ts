export const runtime = "nodejs";

import { NextResponse } from "next/server";

/**
 * This is a simple mock data source.
 * Later, we can replace this with CoinGecko or another API
 * and cache it every 6 hours.
 */

export async function GET() {
  const coins = [
    {
      id: "bitcoin",
      name: "Bitcoin",
      symbol: "BTC",
      image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png",
      price: 68250,
      marketCap: 1340000000000,
      signal: "green",
    },
    {
      id: "ethereum",
      name: "Ethereum",
      symbol: "ETH",
      image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png",
      price: 3550,
      marketCap: 426000000000,
      signal: "yellow",
    },
    {
      id: "solana",
      name: "Solana",
      symbol: "SOL",
      image: "https://assets.coingecko.com/coins/images/4128/large/solana.png",
      price: 142,
      marketCap: 64000000000,
      signal: "red",
    },
  ];

  return NextResponse.json(coins);
}
