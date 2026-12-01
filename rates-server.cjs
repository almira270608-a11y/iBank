const { createServer } = require('node:http');

const individual = 'Individual customers';
const corporate = 'Corporate customers';

const interestRates = [
  [individual, '1m', '4.50%'],
  [corporate, '2m', '5.50%'],
  [individual, '1m', '4.50%'],
  [corporate, '6m', '2.50%'],
  [individual, '1m', '4.50%'],
  [corporate, '8m', '6.50%'],
  [individual, '1m', '4.50%'],
  [individual, '1m', '4.50%'],
  [corporate, '7m', '6.80%'],
  [individual, '1m', '4.50%'],
  [individual, '12m', '5.90%'],
  [individual, '1m', '4.50%'],
].map(([kind, deposit, rate], index) => ({
  id: String(index + 1),
  kind,
  deposit,
  rate,
}));

const exchangeRates = [
  ['Vietnam', '🇻🇳', '1.403', '1.746'],
  ['Nicaragua', '🇳🇮', '9.123', '12.09'],
  ['Korea', '🇰🇷', '3.704', '5.151'],
  ['Russia', '🇷🇺', '116.0', '144.4'],
  ['China', '🇨🇳', '1.725', '2.234'],
  ['Portuguese', '🇵🇹', '1.403', '1.746'],
  ['Korea', '🇰🇷', '3.454', '4.312'],
  ['French', '🇫🇷', '23.45', '34.56'],
  ['Nicaragua', '🇳🇮', '263.1', '300.3'],
  ['China', '🇨🇳', '1.725', '2.234'],
].map(([country, flag, buy, sell], index) => ({
  id: String(index + 1),
  country,
  flag,
  buy,
  sell,
}));

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

const server = createServer((request, response) => {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    sendJson(response, 405, { error: 'Method not allowed' });
    return;
  }

  const path = request.url?.split('?')[0];

  switch (path) {
    case '/api/interest-rates':
      sendJson(response, 200, interestRates);
      break;
    case '/api/exchange-rates':
      sendJson(response, 200, exchangeRates);
      break;
    default:
      sendJson(response, 404, { error: 'Not found' });
  }
});

server.listen(3001, '0.0.0.0', () => {
  console.log('Rates API started on port 3001');
});