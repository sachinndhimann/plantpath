"""Where the daily product finder looks. Add a seller by adding a line.

kind "shopify": reads <base>/products.json (public on Shopify stores).
kind "woo":     reads <base>/wp-json/wc/store/v1/products (public WooCommerce Store API).
vegan_only: every product in the store is vegan, so no per-product vegan hint is needed.
Otherwise a product must say vegan / plant-based / dairy-free in its own text to be proposed.
"""

SOURCES = [
    {"name": "Vegan Dukan", "kind": "shopify", "base": "https://vegandukan.com", "vegan_only": True},
    {"name": "White Cub", "kind": "shopify", "base": "https://whitecub.in", "vegan_only": True},
    {"name": "Nature's Soul Shop", "kind": "shopify", "base": "https://naturessoulshop.com", "vegan_only": False},
    {"name": "Catchycourt", "kind": "woo", "base": "https://catchycourt.com", "vegan_only": False},
]
