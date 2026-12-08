import time
import httpx

BASE = "https://api.openf1.org/v1"
_cache = {}
TTL = 300  # cache for 5 minutes


async def get(endpoint: str, **params):
    key = (endpoint, tuple(sorted(params.items())))
    now = time.time()
    if key in _cache and now - _cache[key][0] < TTL:
        return _cache[key][1]
    async with httpx.AsyncClient(timeout=20) as client:
        r = await client.get(f"{BASE}/{endpoint}", params=params)
        r.raise_for_status()
        data = r.json()
    _cache[key] = (now, data)
    return data


async def race_summary(session_key="latest"):
    session = await get("sessions", session_key=session_key)
    drivers = await get("drivers", session_key=session_key)
    results = await get("session_result", session_key=session_key)
    pits = await get("pit", session_key=session_key)
    return {"session": session, "drivers": drivers, "results": results, "pit_stops": pits}
