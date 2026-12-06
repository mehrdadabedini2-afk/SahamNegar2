
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

URL = "https://cdn.tsetmc.com/api/ClosingPrice/GetMarketWatch?market=0&industrialGroup=&paperTypes[0]=1&paperTypes[1]=2&paperTypes[2]=3&paperTypes[3]=4&paperTypes[4]=5&paperTypes[5]=6&paperTypes[6]=7&paperTypes[7]=8&paperTypes[8]=9&showTraded=false&withBestLimits=true&hEven=0&RefID=0"

def get_market():
    request = Request(URL, headers={
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json"
    })

    with urlopen(request, timeout=40) as response:
        return json.loads(response.read().decode("utf-8"))

def main():
    data = get_market()

    if not isinstance(data.get("marketwatch"), list):
        raise ValueError("ساختار اطلاعات بازار معتبر نیست")

    output = {
        "source": "TSETMC",
        "updated": datetime.now(timezone.utc).isoformat(),
        "count": len(data["marketwatch"]),
        "stocks": data["marketwatch"]
    }

    path = Path("data")
    path.mkdir(exist_ok=True)

    (path / "market.json").write_text(
        json.dumps(output, ensure_ascii=False),
        encoding="utf-8"
    )

    print("تعداد رکوردها:", output["count"])
    print("اطلاعات بازار ذخیره شد")

if __name__ == "__main__":
    main()
