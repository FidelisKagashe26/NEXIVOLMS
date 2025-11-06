import type { BaseEntity } from '../../../types/common';
import type { AmountType } from '../../../types/enums';

export type FeeTiming = 'UPFRONT' | 'EACH_INSTALLMENT';

export interface ProductFeeDTO extends BaseEntity {
  product: string;
  name: string;
  amount_type: AmountType;   // 'FIXED' | 'PCT_PRINCIPAL'
  amount: string;            // decimal (e.g. '2500.00' or '2.5' for percent)
  timing: FeeTiming;
}

export interface ProductFeeCreate {
  name: string;
  amount_type: AmountType;
  amount: string;
  timing: FeeTiming;
}

export type ProductFeeUpdate = Partial<ProductFeeCreate>;
