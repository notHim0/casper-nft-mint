const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    '/casper-node',
    createProxyMiddleware({
      // FIX: Use the stable Load Balancer Domain instead of a raw IP
      target: 'https://node.testnet.casper.network',

      changeOrigin: true,
      secure: false, // Ignore SSL certificate issues if any
      pathRewrite: {
        '^/casper-node': '' // Request to /casper-node/rpc -> sends /rpc to target
      },
      onProxyRes: function (proxyRes) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
      },
      onProxyReq: (proxyReq, req, res) => {
        // Optional: Log to see if requests are actually hitting the proxy
        console.log(
          `[Proxy] Sending ${req.method} to: https://node.testnet.casper.network${proxyReq.path}`
        );
      }
    })
  );
};
