from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import Request, urlopen
from urllib.parse import urlparse, parse_qs
import json
from datetime import datetime, timedelta, timezone

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = parse_qs(urlparse(self.path).query)
        sport = query.get("sport", ["Cricket"])[0]

        if sport != "Cricket":
            self.send_error(400, "Unsupported sport")
            return

        today = datetime.now(timezone.utc) + timedelta(hours=6)
        events = []

        for i in range(4):
            day = (today + timedelta(days=i)).strftime("%Y-%m-%d")
            url = (
                "https://www.thesportsdb.com/api/v1/json/123/"
                f"eventsday.php?d={day}&s=Cricket"
            )
            try:
                req = Request(url, headers={"User-Agent": "MRM-LIVE-TV"})
                with urlopen(req, timeout=15) as response:
                    data = json.loads(response.read().decode("utf-8"))
                    events.extend(data.get("events") or [])
            except Exception as error:
                print("API error:", error)

        body = json.dumps({"events": events}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

HTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
