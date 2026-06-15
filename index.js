const https = require('https');
const http = require('http');
const url = require('url');

// ========== 只改这里的 API Key 为你自己的 ==========
const DOUBAO_API_KEY = 'ark-6c10c4e4-c1a6-4d22-9bb3-bb5acbd53767-c0783'; // ← 替换成你复制的完整Key
const MODEL_NAME = 'doubao-seed-2-0-lite';
const PORT = process.env.PORT || 3000;

// 处理GET请求，格式和api.yaohud.cn完全一致
function handleRequest(req, res) {
  const params = url.parse(req.url, true).query;
  const key = params.key;
  const text = params.text;

  // 校验key，和你原来的机器人保持一致
  if (key !== 'V2DE2dOJ4RIzr5W1D83') {
    res.writeHead(401, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('key无效');
    return;
  }
  if (!text) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('缺少text参数');
    return;
  }

  // 调用豆包API
  const postData = JSON.stringify({
    model: MODEL_NAME,
    messages: [{ role: 'user', content: text }],
    temperature: 0.7
  });

  const options = {
    hostname: 'ark.cn-beijing.volces.com',
    path: '/api/v3/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DOUBAO_API_KEY}`,
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const proxyReq = https.request(options, (proxyRes) => {
    let respBuf = '';
    proxyRes.on('data', (chunk) => { respBuf += chunk; });
    proxyRes.on('end', () => {
      try {
        const data = JSON.parse(respBuf);
        const reply = data.choices?.[0]?.message?.content || '无回复';
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(reply);
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('API调用失败');
      }
    });
  });

  proxyReq.on('error', (err) => {
    console.error('请求豆包API失败:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('API调用失败');
  });

  proxyReq.write(postData);
  proxyReq.end();
}

// 创建服务器
const server = http.createServer((req, res) => {
  if (req.method === 'GET') {
    handleRequest(req, res);
    return;
  }
  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`✅ 服务已启动，端口 ${PORT}`);
});