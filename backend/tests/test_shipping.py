"""Tests for the shipping fee rule."""
import pytest
from backend.app.rules.shipping import calculate_shipping, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE


class TestCalculateShipping:
    def test_zero_subtotal_pays_shipping(self):
        assert calculate_shipping(0) == SHIPPING_FEE

    def test_one_vnd_pays_shipping(self):
        assert calculate_shipping(1) == SHIPPING_FEE

    def test_just_below_threshold_pays_shipping(self):
        assert calculate_shipping(FREE_SHIPPING_THRESHOLD - 1) == SHIPPING_FEE

    def test_exact_threshold_is_free(self):
        assert calculate_shipping(FREE_SHIPPING_THRESHOLD) == 0

    def test_above_threshold_is_free(self):
        assert calculate_shipping(FREE_SHIPPING_THRESHOLD + 1) == 0

    def test_large_order_is_free(self):
        assert calculate_shipping(10_000_000) == 0

    def test_typical_small_order(self):
        # 190_000 VND (USB-C charger) → shipping applies
        assert calculate_shipping(190_000) == SHIPPING_FEE

    def test_typical_large_order(self):
        # 14_900_000 VND (MacBook Air) → free
        assert calculate_shipping(14_900_000) == 0

    def test_negative_subtotal_raises(self):
        with pytest.raises(ValueError):
            calculate_shipping(-1)

    def test_shipping_fee_value(self):
        assert SHIPPING_FEE == 30_000

    def test_free_threshold_value(self):
        assert FREE_SHIPPING_THRESHOLD == 500_000
