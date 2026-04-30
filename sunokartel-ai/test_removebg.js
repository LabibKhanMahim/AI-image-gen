fetch('https://api.remove.bg/v1.0/removebg', {
  method: 'POST',
  headers: {
    'X-Api-Key': 'dummy_key'
  },
  body: new URLSearchParams({
    image_file_b64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    size: 'auto'
  })
}).then(async r => {
  console.log(r.status, r.statusText);
  console.log(await r.text());
}).catch(console.error);
