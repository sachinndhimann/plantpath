"""Cities PlantPath knows about, for "deliver to" and nearest-city detection.

``region`` is the name sellers use for a delivery area (e.g. White Cub's
"Delhi NCR"), so Noida and Gurugram both count as Delhi NCR. Coordinates are
approximate city centres and are only used in the browser to pick the nearest
city; a person's exact location is never sent to the server.
"""

_NCR, _MMR, _TRI = "Delhi NCR", "Mumbai", "Chandigarh tricity"

# name, state, region (defaults to the city name), lat, lon
_ROWS = [
    ("Mohali (SAS Nagar)", "Punjab", _TRI, 30.7046, 76.7179),
    ("Chandigarh", "Chandigarh", _TRI, 30.7333, 76.7794),
    ("Panchkula", "Haryana", _TRI, 30.6942, 76.8606),
    ("Zirakpur", "Punjab", _TRI, 30.6425, 76.8173),
    ("Delhi", "Delhi", _NCR, 28.6139, 77.2090),
    ("Gurugram", "Haryana", _NCR, 28.4595, 77.0266),
    ("Noida", "Uttar Pradesh", _NCR, 28.5355, 77.3910),
    ("Ghaziabad", "Uttar Pradesh", _NCR, 28.6692, 77.4538),
    ("Faridabad", "Haryana", _NCR, 28.4089, 77.3178),
    ("Mumbai", "Maharashtra", _MMR, 19.0760, 72.8777),
    ("Navi Mumbai", "Maharashtra", _MMR, 19.0330, 73.0297),
    ("Thane", "Maharashtra", _MMR, 19.2183, 72.9781),
    ("Pune", "Maharashtra", None, 18.5204, 73.8567),
    ("Bengaluru", "Karnataka", None, 12.9716, 77.5946),
    ("Hyderabad", "Telangana", None, 17.3850, 78.4867),
    ("Chennai", "Tamil Nadu", None, 13.0827, 80.2707),
    ("Kolkata", "West Bengal", None, 22.5726, 88.3639),
    ("Ahmedabad", "Gujarat", None, 23.0225, 72.5714),
    ("Jaipur", "Rajasthan", None, 26.9124, 75.7873),
    ("Lucknow", "Uttar Pradesh", None, 26.8467, 80.9462),
    ("Ludhiana", "Punjab", None, 30.9010, 75.8573),
    ("Amritsar", "Punjab", None, 31.6340, 74.8723),
    ("Jalandhar", "Punjab", None, 31.3260, 75.5762),
    ("Dehradun", "Uttarakhand", None, 30.3165, 78.0322),
    ("Shimla", "Himachal Pradesh", None, 31.1048, 77.1734),
    ("Kochi", "Kerala", None, 9.9312, 76.2673),
    ("Thiruvananthapuram", "Kerala", None, 8.5241, 76.9366),
    ("Coimbatore", "Tamil Nadu", None, 11.0168, 76.9558),
    ("Mysuru", "Karnataka", None, 12.2958, 76.6394),
    ("Visakhapatnam", "Andhra Pradesh", None, 17.6868, 83.2185),
    ("Indore", "Madhya Pradesh", None, 22.7196, 75.8577),
    ("Bhopal", "Madhya Pradesh", None, 23.2599, 77.4126),
    ("Nagpur", "Maharashtra", None, 21.1458, 79.0882),
    ("Surat", "Gujarat", None, 21.1702, 72.8311),
    ("Vadodara", "Gujarat", None, 22.3072, 73.1812),
    ("Goa (Panaji)", "Goa", None, 15.4909, 73.8278),
    ("Patna", "Bihar", None, 25.5941, 85.1376),
    ("Bhubaneswar", "Odisha", None, 20.2961, 85.8245),
    ("Guwahati", "Assam", None, 26.1445, 91.7362),
]

CITIES = [{"name": n, "state": st, "region": rg or n, "lat": la, "lon": lo} for n, st, rg, la, lo in _ROWS]
CITY_BY_NAME = {c["name"]: c for c in CITIES}


def region_of(city: str | None) -> str | None:
    c = CITY_BY_NAME.get(city or "")
    return c["region"] if c else None
