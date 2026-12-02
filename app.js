
const http = require('http');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {

    if (req.url === '/') {
        res.writeHead(302, {
            'Location': 'https://www.solvative.com'
        });
        res.end();
    }

    else if (req.url === '/health') {
        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
            status: 'UP',
            application: 'Solvative Node.js App'
        }));
    }

    else {
        res.writeHead(404);
        res.end('Page Not Found');
    }
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
