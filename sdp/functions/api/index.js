const CACHE_NAME = 'shared-data-cache';
const MAX = 16;
const DEBOUNCE_MS = 600;

let pendingData = [];
let writeTimer = null;
let writePromise = null;

// GET /api?info - 读取数据
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  const cache = await caches.open(CACHE_NAME);
  const cacheKey = new Request(`${url.origin}/api/store-data`);

  // 如果有 info 参数，说明是写入操作但用 GET 方式（如 /api?info=xxx）
  if (url.searchParams.has('info')) {
    try {
      const info = url.searchParams.get('info');
      const newData = JSON.parse(info);
      
      pendingData.push(newData);
      const result = await scheduleWrite(cache, cacheKey);
      
      return new Response(JSON.stringify({ 
        status: "ok", 
        count: result.length
      }), { headers });
      
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), { 
        headers, 
        status: 400 
      });
    }
  }

  // 纯读取操作
  if (writeTimer) {
    await flushWrite(cache, cacheKey);
  }
  
  const cached = await cache.match(cacheKey);
  
  if (cached) {
    const data = await cached.json();
    return new Response(JSON.stringify(data), { headers });
  }

  return new Response(JSON.stringify([]), { headers });
}

// POST /api?info=xxx - 写入数据（更标准的 REST 方式）
export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  const cache = await caches.open(CACHE_NAME);
  const cacheKey = new Request(`${url.origin}/api/store-data`);

  try {
    let newData;
    
    // 优先从查询参数读取
    if (url.searchParams.has('info')) {
      const info = url.searchParams.get('info');
      newData = JSON.parse(info);
    } else {
      // 否则从 body 读取
      const body = await request.json();
      newData = body;
    }
    
    pendingData.push(newData);
    const result = await scheduleWrite(cache, cacheKey);
    
    return new Response(JSON.stringify({ 
      status: "ok", 
      count: result.length
    }), { headers });
    
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { 
      headers, 
      status: 400 
    });
  }
}

// OPTIONS 预检请求
export async function onRequestOptions(context) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  
  return new Response(null, { headers, status: 204 });
}

async function scheduleWrite(cache, cacheKey) {
  if (writePromise) {
    await writePromise.catch(() => {});
  }
  
  if (writeTimer) {
    clearTimeout(writeTimer);
  }
  
  writePromise = new Promise((resolve) => {
    writeTimer = setTimeout(async () => {
      const result = await flushWrite(cache, cacheKey);
      resolve(result);
    }, DEBOUNCE_MS);
  });
  
  return writePromise;
}

async function flushWrite(cache, cacheKey) {
  if (pendingData.length === 0) {
    const cached = await cache.match(cacheKey);
    return cached ? await cached.json() : [];
  }
  
  const dataToWrite = pendingData.splice(0, pendingData.length);
  writeTimer = null;
  
  try {
    let store = [];
    const cached = await cache.match(cacheKey);
    if (cached) {
      const text = await cached.text();
      store = JSON.parse(text);
    }
    
    store.push(...dataToWrite);
    while (store.length > MAX) {
      store.shift();
    }
    
    const responseToCache = new Response(JSON.stringify(store), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'max-age=3600'
      }
    });
    
    await cache.put(cacheKey, responseToCache);
    return store;
    
  } catch (e) {
    pendingData.unshift(...dataToWrite);
    throw e;
  }
}