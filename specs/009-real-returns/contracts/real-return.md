# Contract: Index and Real Return (pure, unit tested)

## readIndex(json) → PriceIndex | null
1. Valid file → `first` = 2005-01, `last` = last key of `new.months`.
2. A month ≤ link reads the old value exactly; for example "44.09" becomes 4409/100.
3. A month > link reads `new × old(link) ÷ new(link)`, exactly.
4. A gap, a non-positive value, a bad month, or a link mismatch → `null`.

## factor(index, month)
5. month = last → 1; month < first → null; month > last → 1.
6. 2005-01 → `I(last) ÷ 44.0` on the linked base.

## realHolding(holding, txs, index) → RealReturn | null
7. One buy of 1,000 ₺ in month m, valued at V today → cost = 1,000 × I(last) ÷ I(m);
   gain = V − cost.
8. Buy, then sell half → real cost halves, as in the lira fold.
9. Any transaction before 2005-01 → null.
10. A transaction after the last month → factor 1, and `beyond` = true.

## realTotal(holdings, txs, index) → RealReturn | null
11. Sums the held, priced holdings' cost and value. `from` is the earliest month. Null
    when nothing is costed or any holding is null.
