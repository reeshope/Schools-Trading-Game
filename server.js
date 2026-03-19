// =============================================================================
// Ysgol David Hughes - Mock Trading Game Server
// =============================================================================

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { networkInterfaces } = require('os');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// Track authenticated admin socket IDs
const adminSockets = new Set();

function isAdmin(socket) {
  if (!adminSockets.has(socket.id)) {
    socket.emit('admin:authRequired');
    return false;
  }
  return true;
}

// =============================================================================
// STOCK DATA
// =============================================================================

const INITIAL_STOCKS = [
  { symbol: 'APEX',     name: 'ApexTech Corp',    price: 142.50, startPrice: 142.50, sector: 'Technology',    description: 'Leading smartphone & consumer electronics company', priceHistory: [142.50] },
  { symbol: 'VOLT',     name: 'Volt Motors',       price: 215.00, startPrice: 215.00, sector: 'Automotive',    description: 'Electric vehicle manufacturer',                      priceHistory: [215.00] },
  { symbol: 'PULSE',    name: 'Pulse Social',      price: 38.20,  startPrice: 38.20,  sector: 'Technology',    description: 'Global social media platform with 2bn users',        priceHistory: [38.20]  },
  { symbol: 'NORTHOIL', name: 'North Sea Oil',     price: 52.80,  startPrice: 52.80,  sector: 'Energy',        description: 'UK oil & gas exploration company',                   priceHistory: [52.80]  },
  { symbol: 'GREENW',   name: 'GreenWatt Energy',  price: 18.40,  startPrice: 18.40,  sector: 'Energy',        description: 'Renewable energy - wind, solar & tidal',             priceHistory: [18.40]  },
  { symbol: 'BRITBK',   name: 'BritBank plc',      price: 67.30,  startPrice: 67.30,  sector: 'Finance',       description: "UK's largest high street bank",                      priceHistory: [67.30]  },
  { symbol: 'SHOPRT',   name: 'ShopRight Group',   price: 28.90,  startPrice: 28.90,  sector: 'Retail',        description: 'UK supermarket and retail chain',                    priceHistory: [28.90]  },
  { symbol: 'WAVIFY',   name: 'Wavify Music',      price: 95.60,  startPrice: 95.60,  sector: 'Entertainment', description: 'Music & podcast streaming platform',                 priceHistory: [95.60]  },
];

// =============================================================================
// NEWS EVENTS
// =============================================================================

const NEWS_EVENTS = [
  // POSITIVE EVENTS
  {
    id: 1, type: 'positive', emoji: '📱',
    headline: 'APEX Launches Revolutionary Foldable Phone - 5 Million Pre-Orders!',
    body: 'ApexTech Corp has unveiled its game-changing foldable smartphone, shattering pre-order records with 5 million units sold in 24 hours. Analysts upgrade to strong buy.',
    impacts: [{ symbol: 'APEX', percent: 15 }]
  },
  {
    id: 2, type: 'positive', emoji: '⚡',
    headline: 'Volt Motors Smashes Quarterly Sales - 40% Above Estimates!',
    body: 'Volt Motors reports record-breaking quarterly deliveries, beating Wall Street estimates by 40%. The electric vehicle market is accelerating faster than anyone predicted.',
    impacts: [{ symbol: 'VOLT', percent: 14 }]
  },
  {
    id: 3, type: 'positive', emoji: '🛢️',
    headline: 'NorthOil Discovers Major New North Sea Field Worth £8 Billion!',
    body: 'North Sea Oil announces a massive new oil and gas discovery off the Shetland Islands. Independent geologists estimate reserves worth over £8 billion at current prices.',
    impacts: [{ symbol: 'NORTHOIL', percent: 20 }]
  },
  {
    id: 4, type: 'positive', emoji: '🌬️',
    headline: 'GreenWatt Wins £2.1 Billion Government Wind Turbine Contract!',
    body: 'The UK government has awarded GreenWatt Energy a landmark £2.1 billion contract to build the world\'s largest offshore wind farm in the Irish Sea. 10,000 jobs to be created.',
    impacts: [{ symbol: 'GREENW', percent: 22 }]
  },
  {
    id: 5, type: 'positive', emoji: '💰',
    headline: 'BritBank Reports Record Profits - Doubles Dividend!',
    body: 'BritBank plc announces its best ever annual profits of £7.2 billion, smashing all forecasts. The board has voted to double the dividend, rewarding loyal shareholders.',
    impacts: [{ symbol: 'BRITBK', percent: 12 }]
  },
  {
    id: 6, type: 'positive', emoji: '👥',
    headline: 'Pulse Social Hits 3 Billion Users - Ad Revenue Soars 35%!',
    body: 'Pulse Social becomes only the second platform in history to reach 3 billion monthly active users. Advertising revenue has surged 35% year-on-year, exceeding all targets.',
    impacts: [{ symbol: 'PULSE', percent: 13 }]
  },
  {
    id: 7, type: 'positive', emoji: '🎵',
    headline: 'Wavify Signs Exclusive Taylor Swift Deal - 10 Million New Subscribers in 1 Day!',
    body: 'Wavify has secured an exclusive multi-year deal with Taylor Swift, the world\'s most streamed artist. The announcement triggered 10 million new subscriptions within 24 hours.',
    impacts: [{ symbol: 'WAVIFY', percent: 18 }]
  },
  {
    id: 8, type: 'positive', emoji: '🚚',
    headline: 'ShopRight Launches Next-Day Delivery Nationwide - Free for Members!',
    body: 'ShopRight Group unveils its ambitious nationwide next-day delivery service, free for all loyalty card holders. The move is expected to win back customers from online rivals.',
    impacts: [{ symbol: 'SHOPRT', percent: 10 }]
  },
  {
    id: 9, type: 'positive', emoji: '🤖',
    headline: 'APEX AI Assistant Goes Viral - 50 Million Users in One Week!',
    body: 'ApexTech\'s new AI assistant app has become the fastest-growing app in history, gaining 50 million users in its first week. Tech experts say it could redefine the smartphone market.',
    impacts: [{ symbol: 'APEX', percent: 11 }]
  },
  {
    id: 10, type: 'positive', emoji: '⚽',
    headline: 'Volt Motors Signs 5 Premier League Shirt Sponsorships in £200m Deal!',
    body: 'Volt Motors announces a historic £200 million deal to become the shirt sponsor for five Premier League clubs. Brand awareness expected to triple across Europe.',
    impacts: [{ symbol: 'VOLT', percent: 8 }]
  },
  {
    id: 11, type: 'positive', emoji: '🏴󠁷󠁢󠁷󠁬󠁳󠁿',
    headline: 'Wales Becomes UK\'s First 100% Renewable Energy Region - GreenWatt Leads!',
    body: 'In a historic milestone, Wales announces it now generates 100% of its electricity from renewable sources. GreenWatt Energy\'s wind farms provide the majority. Oil demand outlook dims.',
    impacts: [{ symbol: 'GREENW', percent: 14 }, { symbol: 'NORTHOIL', percent: -5 }]
  },
  {
    id: 12, type: 'positive', emoji: '💎',
    headline: 'Mystery Investor Buys 10% Stake in Wavify - Takeover Speculation!',
    body: 'A mysterious shell company has acquired a 10% stake in Wavify Music worth £2.4 billion. Market insiders are buzzing with takeover rumours - could a tech giant be circling?',
    impacts: [{ symbol: 'WAVIFY', percent: 15 }]
  },
  {
    id: 13, type: 'positive', emoji: '🌟',
    headline: 'Celebrity Buys 1,000 Volt Cars for UK Schools and Hospitals!',
    body: 'In an extraordinary act of philanthropy, a global celebrity has purchased 1,000 Volt electric cars to donate to schools and hospitals across the UK. Social media erupts.',
    impacts: [{ symbol: 'VOLT', percent: 9 }]
  },
  // NEGATIVE EVENTS
  {
    id: 14, type: 'negative', emoji: '🔓',
    headline: 'APEX Hit by Massive Data Breach - 100 Million Customers Affected!',
    body: 'ApexTech Corp confirms a devastating cyberattack has exposed the personal data of 100 million customers. The ICO launches an immediate investigation. Class action lawsuits filed.',
    impacts: [{ symbol: 'APEX', percent: -18 }]
  },
  {
    id: 15, type: 'negative', emoji: '🔥',
    headline: 'Volt Recalls 200,000 Cars Over Battery Fire Risk - £800m Cost!',
    body: 'Volt Motors issues an urgent safety recall of 200,000 vehicles after reports of battery fires. The recall will cost an estimated £800 million and has triggered a safety investigation.',
    impacts: [{ symbol: 'VOLT', percent: -22 }]
  },
  {
    id: 16, type: 'negative', emoji: '⚖️',
    headline: 'BritBank Fined £500 Million for Money Laundering!',
    body: 'The Financial Conduct Authority has fined BritBank plc a record £500 million for facilitating money laundering by criminal organisations. Three senior executives have resigned.',
    impacts: [{ symbol: 'BRITBK', percent: -16 }]
  },
  {
    id: 17, type: 'negative', emoji: '🌊',
    headline: 'NorthOil Causes Massive Oil Spill Off Scottish Coast!',
    body: 'A catastrophic pipeline failure has caused the UK\'s worst ever oil spill off the coast of Aberdeenshire. Environmental groups are furious. Government threatens licence revocation.',
    impacts: [{ symbol: 'NORTHOIL', percent: -25 }]
  },
  {
    id: 18, type: 'negative', emoji: '🇪🇺',
    headline: 'Pulse Social Faces £2.3 Billion European Antitrust Fine!',
    body: 'The European Commission has announced a record £2.3 billion antitrust fine against Pulse Social for abusing its dominant market position. Further regulatory crackdowns expected.',
    impacts: [{ symbol: 'PULSE', percent: -17 }]
  },
  {
    id: 19, type: 'negative', emoji: '🎤',
    headline: 'Major Record Labels Threaten to Leave Wavify Over Royalty Dispute!',
    body: 'Three of the world\'s biggest record labels have given Wavify a 30-day ultimatum to renegotiate royalty rates or they will pull all music from the platform. Millions of tracks at risk.',
    impacts: [{ symbol: 'WAVIFY', percent: -20 }]
  },
  {
    id: 20, type: 'negative', emoji: '📉',
    headline: 'ShopRight Profit Warning - Worst Christmas in a Decade!',
    body: 'ShopRight Group shocks the market with a profits warning, revealing its worst festive trading period in 10 years. Online competition and rising costs blamed. CEO apologises to shareholders.',
    impacts: [{ symbol: 'SHOPRT', percent: -14 }]
  },
  {
    id: 21, type: 'negative', emoji: '🌪️',
    headline: 'GreenWatt Offshore Wind Farm Destroyed in Storm Fionnuala!',
    body: 'Storm Fionnuala, the most powerful storm to hit the UK in 50 years, has caused catastrophic damage to GreenWatt\'s flagship offshore wind farm. Repairs estimated at £600 million.',
    impacts: [{ symbol: 'GREENW', percent: -15 }]
  },
  {
    id: 22, type: 'negative', emoji: '🚫',
    headline: 'Pulse Social Banned in India, Indonesia and Brazil!',
    body: 'Regulators in India, Indonesia and Brazil have simultaneously announced bans on Pulse Social, citing data privacy violations and election interference. 800 million users affected.',
    impacts: [{ symbol: 'PULSE', percent: -16 }]
  },
  {
    id: 23, type: 'negative', emoji: '🛒',
    headline: 'ShopRight CEO Spotted Shopping at Rival Supermarket - Goes Viral!',
    body: 'ShopRight\'s CEO has been photographed buying groceries at a rival supermarket. The embarrassing images have gone viral with 50 million views. "If he doesn\'t shop there, why should we?"',
    impacts: [{ symbol: 'SHOPRT', percent: -6 }]
  },
  // MARKET-WIDE / SECTOR EVENTS
  {
    id: 24, type: 'neutral', emoji: '🏦',
    headline: 'Bank of England Raises Rates to 6% - Banks Benefit, Tech Falls!',
    body: 'The Bank of England raises interest rates to 6%, the highest in 25 years, in a bid to tackle inflation. Banks profit from higher margins, but tech stocks fall as growth expectations are cut.',
    impacts: [{ symbol: 'BRITBK', percent: 9 }, { symbol: 'APEX', percent: -6 }, { symbol: 'VOLT', percent: -8 }, { symbol: 'WAVIFY', percent: -7 }]
  },
  {
    id: 25, type: 'negative', emoji: '📊',
    headline: 'UK Enters Recession - GDP Falls for Second Consecutive Quarter!',
    body: 'Official figures confirm the UK is in recession for the first time since 2009. Consumer spending has collapsed, hitting retailers and car manufacturers hardest. Banks warn of rising bad debts.',
    impacts: [{ symbol: 'SHOPRT', percent: -10 }, { symbol: 'BRITBK', percent: -8 }, { symbol: 'APEX', percent: -12 }, { symbol: 'VOLT', percent: -15 }]
  },
  {
    id: 26, type: 'positive', emoji: '💻',
    headline: 'AI Revolution Drives Tech Boom - Markets Hit All-Time Highs!',
    body: 'A wave of breakthrough AI announcements has triggered a tech-sector boom, with investors piling into technology and growth stocks. Market analysts call it the biggest tech rally since 2021.',
    impacts: [{ symbol: 'APEX', percent: 9 }, { symbol: 'PULSE', percent: 8 }, { symbol: 'WAVIFY', percent: 10 }, { symbol: 'VOLT', percent: 7 }]
  },
  {
    id: 27, type: 'negative', emoji: '🛢️',
    headline: 'Oil Price Crashes - OPEC Floods the Market!',
    body: 'OPEC members have agreed to massively increase oil production in a shock move, sending oil prices tumbling 30%. Energy companies face a brutal squeeze, while green energy surges on the news.',
    impacts: [{ symbol: 'NORTHOIL', percent: -18 }, { symbol: 'GREENW', percent: 8 }]
  },
  {
    id: 28, type: 'crash', emoji: '💥',
    headline: 'MARKET CRASH - Global Panic Selling Hits All Stocks!',
    body: 'BREAKING: A shock geopolitical event has triggered global financial panic. Markets are in freefall. Investors are selling everything. Circuit breakers triggered on multiple exchanges.',
    impacts: 'ALL_CRASH'
  },
  {
    id: 29, type: 'positive', emoji: '🚀',
    headline: 'Markets Rebound - Bargain Hunters Return!',
    body: 'Global markets stage a dramatic comeback as investors return to pick up beaten-down stocks. Fund managers say the panic was overdone and this is the buying opportunity of the decade.',
    impacts: 'ALL_REBOUND'
  },
  {
    id: 30, type: 'positive', emoji: '💚',
    headline: 'Budget: £10 Billion Green Energy Investment Announced!',
    body: 'The Chancellor announces a landmark £10 billion green energy investment package in today\'s Budget. Electric vehicles and renewables are the big winners. Oil and gas companies face a new windfall tax.',
    impacts: [{ symbol: 'GREENW', percent: 18 }, { symbol: 'VOLT', percent: 12 }, { symbol: 'NORTHOIL', percent: -8 }]
  },
];

// =============================================================================
// GAME STATE
// =============================================================================

function deepCloneStocks() {
  return INITIAL_STOCKS.map(s => ({
    ...s,
    price: s.startPrice,
    priceHistory: [s.startPrice]
  }));
}

let gameState = {
  status: 'lobby',
  startTime: null,
  duration: 30,
  teams: {},
  stocks: deepCloneStocks(),
  newsHistory: [],
  tradeHistory: [],
  settings: {
    startingCapital: 10000,
    tradingFeePercent: 1,
    maxSharesPerTrade: 500
  }
};

let priceUpdateInterval = null;
let teamCounter = 1;

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function round2(n) {
  return Math.round(n * 100) / 100;
}

function getStock(symbol) {
  return gameState.stocks.find(s => s.symbol === symbol);
}

function getTeamPortfolioValue(team) {
  let holdingsValue = 0;
  for (const [symbol, shares] of Object.entries(team.holdings)) {
    const stock = getStock(symbol);
    if (stock && shares > 0) {
      holdingsValue += stock.price * shares;
    }
  }
  return round2(team.cash + holdingsValue);
}

function getLeaderboard() {
  return Object.entries(gameState.teams)
    .map(([id, team]) => {
      const portfolioValue = getTeamPortfolioValue(team);
      const pnl = round2(portfolioValue - gameState.settings.startingCapital);
      const pnlPercent = round2((pnl / gameState.settings.startingCapital) * 100);
      return {
        id,
        name: team.name,
        cash: round2(team.cash),
        portfolioValue,
        pnl,
        pnlPercent,
        tradeCount: team.tradeCount || 0
      };
    })
    .sort((a, b) => b.portfolioValue - a.portfolioValue);
}

function getPublicGameState() {
  return {
    status: gameState.status,
    startTime: gameState.startTime,
    duration: gameState.duration,
    stocks: gameState.stocks.map(s => ({
      symbol: s.symbol,
      name: s.name,
      price: s.price,
      startPrice: s.startPrice,
      sector: s.sector,
      description: s.description,
      priceHistory: s.priceHistory.slice(-100)
    })),
    newsHistory: gameState.newsHistory.slice(-20),
    settings: gameState.settings,
    teamCount: Object.keys(gameState.teams).length,
    leaderboard: getLeaderboard()
  };
}

function getTeamState(teamId) {
  const team = gameState.teams[teamId];
  if (!team) return null;
  const portfolioValue = getTeamPortfolioValue(team);
  const pnl = round2(portfolioValue - gameState.settings.startingCapital);
  const holdingsDetail = {};
  for (const [symbol, shares] of Object.entries(team.holdings)) {
    if (shares > 0) {
      const stock = getStock(symbol);
      holdingsDetail[symbol] = {
        shares,
        currentPrice: stock ? stock.price : 0,
        currentValue: stock ? round2(stock.price * shares) : 0,
        avgBuyPrice: team.avgBuyPrices[symbol] || 0
      };
    }
  }
  return {
    teamId,
    name: team.name,
    cash: round2(team.cash),
    portfolioValue,
    pnl,
    holdings: team.holdings,
    holdingsDetail,
    trades: team.trades.slice(-50)
  };
}

function generateJoinCode() {
  const adjectives = ['SWIFT', 'BOLD', 'SHARP', 'APEX', 'IRON', 'FLASH', 'VOLT', 'PRIME'];
  const numbers = Math.floor(100 + Math.random() * 900);
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  return `${adj}${numbers}`;
}

// =============================================================================
// TRADE EXECUTION
// =============================================================================

function executeTrade(teamId, symbol, action, quantity, socket) {
  if (gameState.status !== 'active') {
    return { success: false, error: 'Game is not currently active.' };
  }

  const team = gameState.teams[teamId];
  if (!team) return { success: false, error: 'Team not found.' };

  const stock = getStock(symbol);
  if (!stock) return { success: false, error: 'Stock not found.' };

  const qty = parseInt(quantity);
  if (!qty || qty <= 0 || qty > gameState.settings.maxSharesPerTrade) {
    return { success: false, error: `Quantity must be between 1 and ${gameState.settings.maxSharesPerTrade}.` };
  }

  const price = stock.price;
  const fee = round2(price * qty * (gameState.settings.tradingFeePercent / 100));
  const tradeValue = round2(price * qty);

  if (action === 'BUY') {
    const totalCost = round2(tradeValue + fee);
    if (team.cash < totalCost) {
      return { success: false, error: `Insufficient funds. Need £${totalCost.toFixed(2)}, have £${team.cash.toFixed(2)}.` };
    }
    team.cash = round2(team.cash - totalCost);

    // Update holdings and average buy price
    const currentShares = team.holdings[symbol] || 0;
    const currentAvg = team.avgBuyPrices[symbol] || 0;
    const newTotalShares = currentShares + qty;
    team.avgBuyPrices[symbol] = round2((currentAvg * currentShares + price * qty) / newTotalShares);
    team.holdings[symbol] = newTotalShares;

  } else if (action === 'SELL') {
    const currentShares = team.holdings[symbol] || 0;
    if (currentShares < qty) {
      return { success: false, error: `Insufficient shares. You own ${currentShares} shares of ${symbol}.` };
    }
    const proceeds = round2(tradeValue - fee);
    team.cash = round2(team.cash + proceeds);
    team.holdings[symbol] = currentShares - qty;
    if (team.holdings[symbol] === 0) {
      delete team.holdings[symbol];
      delete team.avgBuyPrices[symbol];
    }
  } else {
    return { success: false, error: 'Invalid action. Must be BUY or SELL.' };
  }

  // Large trade price impact
  if (tradeValue > 5000) {
    const impact = action === 'BUY' ? 0.002 : -0.002;
    stock.price = round2(stock.price * (1 + impact));
    stock.price = Math.max(0.01, stock.price);
  }

  team.tradeCount = (team.tradeCount || 0) + 1;

  const tradeRecord = {
    id: Date.now() + Math.random(),
    teamId,
    teamName: team.name,
    symbol,
    stockName: stock.name,
    action,
    quantity: qty,
    price,
    value: tradeValue,
    fee,
    timestamp: new Date().toISOString()
  };

  team.trades.push(tradeRecord);
  gameState.tradeHistory.push(tradeRecord);

  // Broadcast trade to admin
  io.emit('admin:tradeExecuted', tradeRecord);

  return { success: true, trade: tradeRecord, teamState: getTeamState(teamId) };
}

// =============================================================================
// PRICE UPDATES
// =============================================================================

function tickPrices() {
  if (gameState.status !== 'active') return;

  gameState.stocks.forEach(stock => {
    const drift = (Math.random() - 0.5) * 0.01; // ±0.5%
    stock.price = round2(stock.price * (1 + drift));
    stock.price = Math.max(0.01, stock.price);
    stock.priceHistory.push(stock.price);
    if (stock.priceHistory.length > 100) {
      stock.priceHistory.shift();
    }
  });

  const update = {
    stocks: gameState.stocks.map(s => ({
      symbol: s.symbol,
      price: s.price,
      startPrice: s.startPrice,
      priceHistory: s.priceHistory.slice(-100)
    })),
    leaderboard: getLeaderboard(),
    timestamp: new Date().toISOString()
  };

  io.emit('price:update', update);
}

function startPriceUpdates() {
  if (priceUpdateInterval) clearInterval(priceUpdateInterval);
  priceUpdateInterval = setInterval(tickPrices, 5000);
}

function stopPriceUpdates() {
  if (priceUpdateInterval) {
    clearInterval(priceUpdateInterval);
    priceUpdateInterval = null;
  }
}

// =============================================================================
// NEWS EVENTS
// =============================================================================

function applyNewsEvent(event, customImpacts) {
  const impacts = customImpacts || event.impacts;
  const affectedStocks = [];

  if (impacts === 'ALL_CRASH') {
    gameState.stocks.forEach(stock => {
      const pct = -(10 + Math.random() * 10) / 100;
      stock.price = round2(stock.price * (1 + pct));
      stock.price = Math.max(0.01, stock.price);
      stock.priceHistory.push(stock.price);
      affectedStocks.push({ symbol: stock.symbol, percent: round2(pct * 100) });
    });
  } else if (impacts === 'ALL_REBOUND') {
    gameState.stocks.forEach(stock => {
      const pct = (6 + Math.random() * 6) / 100;
      stock.price = round2(stock.price * (1 + pct));
      stock.priceHistory.push(stock.price);
      affectedStocks.push({ symbol: stock.symbol, percent: round2(pct * 100) });
    });
  } else if (Array.isArray(impacts)) {
    impacts.forEach(impact => {
      const stock = getStock(impact.symbol);
      if (stock) {
        const pct = impact.percent / 100;
        stock.price = round2(stock.price * (1 + pct));
        stock.price = Math.max(0.01, stock.price);
        stock.priceHistory.push(stock.price);
        if (stock.priceHistory.length > 100) stock.priceHistory.shift();
        affectedStocks.push({ symbol: impact.symbol, percent: impact.percent });
      }
    });
  }

  const newsRecord = {
    id: event.id || Date.now(),
    type: event.type,
    emoji: event.emoji || '📰',
    headline: event.headline,
    body: event.body,
    affectedStocks,
    timestamp: new Date().toISOString()
  };

  gameState.newsHistory.push(newsRecord);

  io.emit('news:event', newsRecord);
  io.emit('price:update', {
    stocks: gameState.stocks.map(s => ({
      symbol: s.symbol,
      price: s.price,
      startPrice: s.startPrice,
      priceHistory: s.priceHistory.slice(-100)
    })),
    leaderboard: getLeaderboard(),
    timestamp: new Date().toISOString()
  });

  return newsRecord;
}

// =============================================================================
// SOCKET.IO EVENT HANDLERS
// =============================================================================

io.on('connection', (socket) => {
  console.log(`[CONNECT] Socket ${socket.id}`);

  // Send current game state to new connection
  socket.emit('game:state', getPublicGameState());

  // ----- ADMIN AUTH -----

  socket.on('admin:auth', (data) => {
    if (data && data.password === ADMIN_PASSWORD) {
      adminSockets.add(socket.id);
      socket.emit('admin:authOk');
      console.log(`[ADMIN] Authenticated: ${socket.id}`);
    } else {
      socket.emit('admin:authFail', { error: 'Incorrect password.' });
    }
  });

  // ----- ADMIN EVENTS -----

  socket.on('admin:start', (settings) => {
    if (!isAdmin(socket)) return;
    if (gameState.status !== 'lobby') return;

    if (settings) {
      if (settings.startingCapital && settings.startingCapital > 0) {
        gameState.settings.startingCapital = parseFloat(settings.startingCapital);
      }
      if (settings.tradingFeePercent !== undefined) {
        gameState.settings.tradingFeePercent = parseFloat(settings.tradingFeePercent);
      }
      if (settings.duration !== undefined) {
        gameState.duration = parseInt(settings.duration);
      }
    }

    // Initialize team cash to starting capital
    Object.values(gameState.teams).forEach(team => {
      team.cash = gameState.settings.startingCapital;
      team.holdings = {};
      team.avgBuyPrices = {};
      team.trades = [];
      team.tradeCount = 0;
    });

    gameState.status = 'active';
    gameState.startTime = new Date().toISOString();

    startPriceUpdates();
    io.emit('game:started', getPublicGameState());
    io.emit('game:state', getPublicGameState());
    console.log('[GAME] Started');
  });

  socket.on('admin:pause', () => {
    if (!isAdmin(socket)) return;
    if (gameState.status === 'active') {
      gameState.status = 'paused';
      stopPriceUpdates();
      io.emit('game:paused', { timestamp: new Date().toISOString() });
      io.emit('game:state', getPublicGameState());
      console.log('[GAME] Paused');
    } else if (gameState.status === 'paused') {
      gameState.status = 'active';
      startPriceUpdates();
      io.emit('game:resumed', { timestamp: new Date().toISOString() });
      io.emit('game:state', getPublicGameState());
      console.log('[GAME] Resumed');
    }
  });

  socket.on('admin:end', () => {
    if (!isAdmin(socket)) return;
    if (gameState.status === 'active' || gameState.status === 'paused') {
      gameState.status = 'ended';
      stopPriceUpdates();
      const finalLeaderboard = getLeaderboard();
      io.emit('game:ended', { leaderboard: finalLeaderboard, timestamp: new Date().toISOString() });
      io.emit('game:state', getPublicGameState());
      console.log('[GAME] Ended');
    }
  });

  socket.on('admin:reset', () => {
    if (!isAdmin(socket)) return;
    stopPriceUpdates();
    gameState = {
      status: 'lobby',
      startTime: null,
      duration: 30,
      teams: {},
      stocks: deepCloneStocks(),
      newsHistory: [],
      tradeHistory: [],
      settings: {
        startingCapital: 10000,
        tradingFeePercent: 1,
        maxSharesPerTrade: 500
      }
    };
    teamCounter = 1;
    io.emit('game:reset', {});
    io.emit('game:state', getPublicGameState());
    console.log('[GAME] Reset');
  });

  socket.on('admin:addTeam', (data) => {
    if (!isAdmin(socket)) return;
    const name = (data && data.name) ? data.name.trim() : `Team ${teamCounter}`;
    if (!name) return;

    const id = `team_${Date.now()}_${teamCounter++}`;
    const joinCode = generateJoinCode();

    gameState.teams[id] = {
      id,
      name,
      joinCode,
      cash: gameState.settings.startingCapital,
      holdings: {},
      avgBuyPrices: {},
      trades: [],
      tradeCount: 0,
      connectedSocketId: null
    };

    socket.emit('admin:teamAdded', { id, name, joinCode, team: gameState.teams[id] });
    io.emit('game:state', getPublicGameState());
    console.log(`[TEAM] Added: ${name} (${joinCode})`);
  });

  socket.on('admin:removeTeam', (data) => {
    if (!isAdmin(socket)) return;
    const { teamId } = data;
    if (gameState.teams[teamId]) {
      const name = gameState.teams[teamId].name;
      delete gameState.teams[teamId];
      io.emit('game:state', getPublicGameState());
      console.log(`[TEAM] Removed: ${name}`);
    }
  });

  socket.on('admin:triggerNews', (data) => {
    if (!isAdmin(socket)) return;
    let event;
    if (data.eventId) {
      event = NEWS_EVENTS.find(e => e.id === data.eventId);
    } else if (data.customNews) {
      event = data.customNews;
    }
    if (!event) {
      socket.emit('error', { message: 'News event not found' });
      return;
    }
    const newsRecord = applyNewsEvent(event, data.customImpacts || null);
    console.log(`[NEWS] Triggered: ${event.headline}`);
  });

  socket.on('admin:adjustPrice', (data) => {
    if (!isAdmin(socket)) return;
    const { symbol, price } = data;
    const stock = getStock(symbol);
    if (!stock || !price || price <= 0) return;

    stock.price = round2(parseFloat(price));
    stock.priceHistory.push(stock.price);
    if (stock.priceHistory.length > 100) stock.priceHistory.shift();

    io.emit('price:update', {
      stocks: gameState.stocks.map(s => ({
        symbol: s.symbol,
        price: s.price,
        startPrice: s.startPrice,
        priceHistory: s.priceHistory.slice(-100)
      })),
      leaderboard: getLeaderboard(),
      timestamp: new Date().toISOString()
    });
    console.log(`[PRICE] Adjusted ${symbol} to £${price}`);
  });

  socket.on('admin:executeTrade', (data) => {
    if (!isAdmin(socket)) return;
    const { teamId, symbol, action, quantity } = data;
    const result = executeTrade(teamId, symbol, action, quantity, socket);
    if (result.success) {
      const teamSocket = getSocketForTeam(teamId);
      if (teamSocket) {
        teamSocket.emit('trade:success', result);
        teamSocket.emit('team:state', result.teamState);
      }
      io.emit('price:update', {
        stocks: gameState.stocks.map(s => ({
          symbol: s.symbol, price: s.price, startPrice: s.startPrice,
          priceHistory: s.priceHistory.slice(-100)
        })),
        leaderboard: getLeaderboard(),
        timestamp: new Date().toISOString()
      });
    }
    socket.emit('admin:tradeResult', result);
  });

  // ----- TEAM EVENTS -----

  socket.on('team:join', (data) => {
    const { joinCode } = data;
    if (!joinCode) {
      socket.emit('team:joinError', { error: 'Please enter a join code.' });
      return;
    }

    const team = Object.values(gameState.teams).find(
      t => t.joinCode.toUpperCase() === joinCode.toUpperCase().trim()
    );

    if (!team) {
      socket.emit('team:joinError', { error: 'Invalid join code. Please check with your teacher.' });
      return;
    }

    team.connectedSocketId = socket.id;
    socket.join(`team_${team.id}`);

    socket.emit('team:joined', {
      teamId: team.id,
      name: team.name,
      joinCode: team.joinCode,
      cash: team.cash,
      holdings: team.holdings,
      gameState: getPublicGameState(),
      teamState: getTeamState(team.id)
    });

    io.emit('game:state', getPublicGameState());
    console.log(`[TEAM] ${team.name} joined via socket ${socket.id}`);
  });

  socket.on('trade:execute', (data) => {
    const { teamId, symbol, action, quantity } = data;
    const result = executeTrade(teamId, symbol, action, quantity, socket);

    if (result.success) {
      socket.emit('trade:success', result);
      socket.emit('team:state', result.teamState);
      io.emit('price:update', {
        stocks: gameState.stocks.map(s => ({
          symbol: s.symbol, price: s.price, startPrice: s.startPrice,
          priceHistory: s.priceHistory.slice(-100)
        })),
        leaderboard: getLeaderboard(),
        timestamp: new Date().toISOString()
      });
    } else {
      socket.emit('trade:error', { error: result.error });
    }
  });

  socket.on('team:getState', (data) => {
    const { teamId } = data;
    if (!teamId) return;
    const teamState = getTeamState(teamId);
    if (teamState) {
      socket.emit('team:state', teamState);
      socket.emit('game:state', getPublicGameState());
    }
  });

  socket.on('disconnect', () => {
    adminSockets.delete(socket.id);
    // Mark team as disconnected
    Object.values(gameState.teams).forEach(team => {
      if (team.connectedSocketId === socket.id) {
        team.connectedSocketId = null;
      }
    });
    console.log(`[DISCONNECT] Socket ${socket.id}`);
  });
});

// Helper to find socket for a team
function getSocketForTeam(teamId) {
  const team = gameState.teams[teamId];
  if (!team || !team.connectedSocketId) return null;
  return io.sockets.sockets.get(team.connectedSocketId);
}

// =============================================================================
// REST API
// =============================================================================

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.get('/api/news', (req, res) => {
  res.json(NEWS_EVENTS);
});

app.get('/api/teams', (req, res) => {
  const teams = Object.values(gameState.teams).map(team => ({
    id: team.id,
    name: team.name,
    joinCode: team.joinCode,
    cash: round2(team.cash),
    portfolioValue: getTeamPortfolioValue(team),
    holdings: team.holdings,
    tradeCount: team.tradeCount || 0
  }));
  res.json(teams);
});

app.get('/api/game/state', (req, res) => {
  res.json(getPublicGameState());
});

// =============================================================================
// START SERVER
// =============================================================================

// Detect local IP (used when running locally)
const nets = networkInterfaces();
let localIP = 'localhost';
for (const name of Object.keys(nets)) {
  for (const net of nets[name]) {
    if (net.family === 'IPv4' && !net.internal) {
      localIP = net.address;
    }
  }
}

const isCloud = !!process.env.RENDER || !!process.env.FLY_APP_NAME || (process.env.NODE_ENV === 'production');

server.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║     🏦  Ysgol David Hughes - Stock Market Challenge       ║');
  console.log('╠══════════════════════════════════════════════════════════╣');
  if (isCloud) {
    console.log('║  Running in cloud mode - use your public URL             ║');
    console.log(`║  Port: ${PORT}                                                ║`);
  } else {
    console.log(`║  Admin Panel:    http://localhost:${PORT}/admin.html         ║`);
    console.log(`║  Team Join:      http://${localIP}:${PORT}/              ║`);
    console.log(`║  Leaderboard:    http://${localIP}:${PORT}/leaderboard.html ║`);
    console.log('╠══════════════════════════════════════════════════════════╣');
    console.log(`║  Local IP: ${localIP}  (share this with teams)           ║`);
  }
  console.log('╚══════════════════════════════════════════════════════════╝\n');
});
