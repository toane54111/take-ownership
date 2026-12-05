"""Shipping fee rule.

Free shipping when subtotal >= 500_000 VND, otherwise 30_000 VND.
All amounts are integers (VND).
"""

FREE_SHIPPING_THRESHOLD = 500_000   # VND
SHIPPING_FEE = 30_000               # VND


def calculate_shipping(subtotal: int) -> int:
    """Return the shipping fee for a given subtotal (VND integer).

    Args:
        subtotal: Order subtotal in VND (must be >= 0).

    Returns:
        0 when subtotal >= FREE_SHIPPING_THRESHOLD, else SHIPPING_FEE.
    """
    if subtotal < 0:
        raise ValueError(f"subtotal must be >= 0, got {subtotal}")
    return 0 if subtotal >= FREE_SHIPPING_THRESHOLD else SHIPPING_FEE
