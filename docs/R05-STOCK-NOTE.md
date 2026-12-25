# R05 Stock Integration Note

This commit adds color/size stock calculation and payment-time stock reduction, with isolated synthetic tests. Order quantities must be positive whole numbers; an omitted quantity retains the existing default of `1`.

The proposed maximum is `100` units per order line. This limit is an integration proposal and requires agreement from the R05 owner before it is treated as the final API contract.
