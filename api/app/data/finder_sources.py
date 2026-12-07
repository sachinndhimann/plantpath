"""Where the daily product finder looks. Add a seller by adding a line.

kind "shopify": reads <base>/products.json (public on Shopify stores).
kind "woo":     reads <base>/wp-json/wc/store/v1/products (public WooCommerce Store API).
vegan_only: every product in the store is vegan, so no per-product vegan hint is needed.
Tofu, tempeh and seitan are vegan by nature, so they need no wording. Otherwise a product must say vegan / plant-based / dairy-free in its own text to be proposed.
"""

SOURCES = [
    {"name": "Vegan Dukan", "kind": "shopify", "base": "https://vegandukan.com", "vegan_only": True},
    {"name": "White Cub", "kind": "shopify", "base": "https://whitecub.in", "vegan_only": True},
    {"name": "Nature's Soul Shop", "kind": "shopify", "base": "https://naturessoulshop.com", "vegan_only": False},
    {"name": "Catchycourt", "kind": "woo", "base": "https://catchycourt.com", "vegan_only": False},
    {"name": "Urban Platter", "kind": "shopify", "base": "https://www.urbanplatter.com", "vegan_only": False},
    {"name": "Hello Tempayy", "kind": "shopify", "base": "https://hellotempayy.com", "vegan_only": True},
]

# Urban Platter and Hello Tempayy were added without being able to open them from the build sandbox:
# check the first run's "Sources checked" lines and remove a source that reports it can't be reached.
