// Proxy local de développement de Create React App.
// Montage sur l'application Express pour conserver le chemin /graphql.
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(createProxyMiddleware('/graphql', {
    target: 'http://127.0.0.1:8082',
    changeOrigin: true,
  }));
};
