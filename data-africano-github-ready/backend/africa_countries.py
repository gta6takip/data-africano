"""54 Afrika ülkesi (CAF / Afrika Birliği) standart taksonomi ve pasaport eşleştirme modülü."""

AFRICAN_COUNTRIES = [
    {"tr": "Cezayir", "en": "Algeria", "iso3": "DZA", "fifa": "ALG"},
    {"tr": "Angola", "en": "Angola", "iso3": "AGO", "fifa": "ANG"},
    {"tr": "Benin", "en": "Benin", "iso3": "BEN", "fifa": "BEN"},
    {"tr": "Botsvana", "en": "Botswana", "iso3": "BWA", "fifa": "BOT"},
    {"tr": "Burkina Faso", "en": "Burkina Faso", "iso3": "BFA", "fifa": "BFA"},
    {"tr": "Burundi", "en": "Burundi", "iso3": "BDI", "fifa": "BDI"},
    {"tr": "Yeşil Burun Adaları", "en": "Cape Verde", "iso3": "CPV", "fifa": "CPV"},
    {"tr": "Kamerun", "en": "Cameroon", "iso3": "CMR", "fifa": "CMR"},
    {"tr": "Orta Afrika Cumhuriyeti", "en": "Central African Republic", "iso3": "CAF", "fifa": "CTA"},
    {"tr": "Çad", "en": "Chad", "iso3": "TCD", "fifa": "CHA"},
    {"tr": "Komorlar", "en": "Comoros", "iso3": "COM", "fifa": "COM"},
    {"tr": "Kongo Cumhuriyeti", "en": "Congo", "iso3": "COG", "fifa": "CGO"},
    {"tr": "Kongo DC", "en": "DR Congo", "iso3": "COD", "fifa": "COD"},
    {"tr": "Fildişi Sahili", "en": "Ivory Coast", "iso3": "CIV", "fifa": "CIV"},
    {"tr": "Cibuti", "en": "Djibouti", "iso3": "DJI", "fifa": "DJI"},
    {"tr": "Mısır", "en": "Egypt", "iso3": "EGY", "fifa": "EGY"},
    {"tr": "Ekvator Ginesi", "en": "Equatorial Guinea", "iso3": "GNQ", "fifa": "EQG"},
    {"tr": "Eritre", "en": "Eritrea", "iso3": "ERI", "fifa": "ERI"},
    {"tr": "Esvatini", "en": "Eswatini", "iso3": "SWZ", "fifa": "SWZ"},
    {"tr": "Etiyopya", "en": "Ethiopia", "iso3": "ETH", "fifa": "ETH"},
    {"tr": "Gabon", "en": "Gabon", "iso3": "GAB", "fifa": "GAB"},
    {"tr": "Gambiya", "en": "Gambia", "iso3": "GMB", "fifa": "GAM"},
    {"tr": "Gana", "en": "Ghana", "iso3": "GHA", "fifa": "GHA"},
    {"tr": "Gine", "en": "Guinea", "iso3": "GIN", "fifa": "GUI"},
    {"tr": "Gine-Bissau", "en": "Guinea-Bissau", "iso3": "GNB", "fifa": "GNB"},
    {"tr": "Kenya", "en": "Kenya", "iso3": "KEN", "fifa": "KEN"},
    {"tr": "Lesotho", "en": "Lesotho", "iso3": "LSO", "fifa": "LES"},
    {"tr": "Liberya", "en": "Liberia", "iso3": "LBR", "fifa": "LBR"},
    {"tr": "Libya", "en": "Libya", "iso3": "LBY", "fifa": "LBY"},
    {"tr": "Madagaskar", "en": "Madagascar", "iso3": "MDG", "fifa": "MAD"},
    {"tr": "Malavi", "en": "Malawi", "iso3": "MWI", "fifa": "MWI"},
    {"tr": "Mali", "en": "Mali", "iso3": "MLI", "fifa": "MLI"},
    {"tr": "Moritanya", "en": "Mauritania", "iso3": "MRT", "fifa": "MTN"},
    {"tr": "Mauritius", "en": "Mauritius", "iso3": "MUS", "fifa": "MRI"},
    {"tr": "Fas", "en": "Morocco", "iso3": "MAR", "fifa": "MAR"},
    {"tr": "Mozambik", "en": "Mozambique", "iso3": "MOZ", "fifa": "MOZ"},
    {"tr": "Namibya", "en": "Namibia", "iso3": "NAM", "fifa": "NAM"},
    {"tr": "Nijer", "en": "Niger", "iso3": "NER", "fifa": "NIG"},
    {"tr": "Nijerya", "en": "Nigeria", "iso3": "NGA", "fifa": "NGA"},
    {"tr": "Ruanda", "en": "Rwanda", "iso3": "RWA", "fifa": "RWA"},
    {"tr": "São Tomé ve Príncipe", "en": "Sao Tome and Principe", "iso3": "STP", "fifa": "STP"},
    {"tr": "Senegal", "en": "Senegal", "iso3": "SEN", "fifa": "SEN"},
    {"tr": "Seyşeller", "en": "Seychelles", "iso3": "SYC", "fifa": "SEY"},
    {"tr": "Sierra Leone", "en": "Sierra Leone", "iso3": "SLE", "fifa": "SLE"},
    {"tr": "Somali", "en": "Somalia", "iso3": "SOM", "fifa": "SOM"},
    {"tr": "Güney Afrika", "en": "South Africa", "iso3": "ZAF", "fifa": "RSA"},
    {"tr": "Güney Sudan", "en": "South Sudan", "iso3": "SSD", "fifa": "SSD"},
    {"tr": "Sudan", "en": "Sudan", "iso3": "SDN", "fifa": "SDN"},
    {"tr": "Tanzanya", "en": "Tanzania", "iso3": "TZA", "fifa": "TAN"},
    {"tr": "Togo", "en": "Togo", "iso3": "TGO", "fifa": "TOG"},
    {"tr": "Tunus", "en": "Tunisia", "iso3": "TUN", "fifa": "TUN"},
    {"tr": "Uganda", "en": "Uganda", "iso3": "UGA", "fifa": "UGA"},
    {"tr": "Zambiya", "en": "Zambia", "iso3": "ZMB", "fifa": "ZAM"},
    {"tr": "Zimbabve", "en": "Zimbabwe", "iso3": "ZWE", "fifa": "ZIM"},
]

ALIASES = {
    "cote d'ivoire": "Fildişi Sahili",
    "côte d'ivoire": "Fildişi Sahili",
    "ivory coast": "Fildişi Sahili",
    "democratic republic of the congo": "Kongo DC",
    "congo dr": "Kongo DC",
    "dr congo": "Kongo DC",
    "the gambia": "Gambiya",
    "gambia": "Gambiya",
    "cabo verde": "Yeşil Burun Adaları",
    "cape verde": "Yeşil Burun Adaları",
    "swaziland": "Esvatini",
}

_LOOKUP = {}
for c in AFRICAN_COUNTRIES:
    for key in (c["tr"], c["en"], c["iso3"], c["fifa"]):
        _LOOKUP[key.lower()] = c


def match_african_country(name: str | None) -> dict | None:
    """Verilen ülke/pasaport metnini 54 Afrika ülkesinden biriyle eşleştirir."""
    if not name:
        return None
    norm = name.strip().lower()
    if norm in _LOOKUP:
        return _LOOKUP[norm]
    if norm in ALIASES:
        return _LOOKUP[ALIASES[norm].lower()]
    return None


def classify_african_eligibility(primary_nat: str | None, secondary_nats: list[str] | None = None) -> dict:
    """Birincil uyruk veya ikinci pasaport üzerinden Afrika uygunluğunu belirler."""
    secondary_nats = secondary_nats or []
    primary_match = match_african_country(primary_nat)
    secondary_matches = [m for n in secondary_nats if (m := match_african_country(n)) is not None]

    if primary_match:
        return {
            "eligible": True,
            "passport_type": "primary",
            "african_country": primary_match["tr"],
            "code": primary_match["fifa"],
            "dual_passport": len(secondary_matches) > 0,
            "second_passports": [m["tr"] for m in secondary_matches],
        }
    if secondary_matches:
        first = secondary_matches[0]
        return {
            "eligible": True,
            "passport_type": "dual_passport",
            "african_country": first["tr"],
            "code": first["fifa"],
            "dual_passport": True,
            "second_passports": [m["tr"] for m in secondary_matches],
        }
    return {
        "eligible": False,
        "passport_type": "none",
        "african_country": None,
        "code": None,
        "dual_passport": False,
        "second_passports": [],
    }
