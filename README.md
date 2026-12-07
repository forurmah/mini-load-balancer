# Mini Load Balancer (Node.js)

A load balancer in 38 lines of plain Node.js, no libraries. I built it to understand how load balancers work instead of just memorizing system design diagrams.

Think of it as the person at the front of a supermarket, sending each customer to an open checkout lane.

## What it does

1. **Round-robin**: sends each request to the next server in turn (1, 2, 3, 1, 2, 3…).
2. **Health checks**: every 2 seconds, pings each server and stops sending traffic to dead ones.
3. **Retry on failure**: if a request to a server fails, marks that server as down right away and tries the next one.

## Files

| File | What it is |
|---|---|
| `lb.js` | The load balancer (listens on port 8000) |
| `backend.js` | A tiny test server that replies with its port number |

## How to run it

Requires Node.js 18 or newer.

Open 4 terminals in this folder:

```bash
# Terminals 1-3: start three backend servers
node backend.js 8001
node backend.js 8002
node backend.js 8003

# Terminal 4: start the load balancer
node lb.js
```

Then send some requests:

```bash
curl localhost:8000
curl localhost:8000
curl localhost:8000
```

You should see the replies rotate between servers 8001, 8002 and 8003.

## The experiment: breaking it on purpose

1. Send requests in a loop:
   ```bash
   for i in $(seq 1 20); do curl -s localhost:8000; sleep 0.1; done
   ```
2. While it's running, stop one backend (press Ctrl+C in its terminal).
3. Count the errors.

To see what happens **without** retry, change the loop in `lb.js` from `attempt < SERVERS.length` to `attempt < 1` and run it again.

## Results

| Version | Failed requests (out of 20) |
|---|---|
| Without retry | [your number] |
| With retry | [your number] |

## What I learned

- **A health check tells you a server *was* alive, not that it *is* alive.** Between a crash and the next check, traffic still goes to the dead server. That gap caused the errors.
- **Checking more often shrinks the gap but doesn't remove it.** Retries cover what's left.
- **Retries aren't always safe.** Retrying a payment request could charge someone twice. That's why this load balancer only accepts GET requests.
- [Add one thing in your own words: what surprised or confused you.]

## Limitations

This is a learning project, not production code:

- Handles GET requests only.
- Round-robin ignores server load: a slow server gets the same traffic as a fast one.
- No HTTPS, request bodies, headers forwarding, or connection pooling.
- The test is small (20 requests). It's a demo, not a benchmark.

## Next steps

- [ ] **Least connections**: send traffic to the server with the fewest active requests
- [ ] **Weighted round-robin**: give stronger servers more traffic
- [ ] **Rate limiting**: protect servers from traffic spikes
