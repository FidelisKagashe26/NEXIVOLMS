import type { BaseEntity } from '../../../types/common'
import type { AmountType } from '../../../types/enums'

export type FeeTiming = 'UPFRONT' | 'EACH_INSTALLMENT'

export interface ProductFeeDTO extends BaseEntity {
  product: string
  name: string
  amount_type: AmountType         // FIXED | PCT_PRINCIPAL
  amount: string                  // decimal as string; if percent, e.g. "2.5"
  timing: FeeTiming               // UPFRONT | EACH_INSTALLMENT
}

export interface ProductFeeCreate {
  name: string
  amount_type: AmountType
  amount: string
  timing: FeeTiming
}

export type ProductFeeUpdate = Partial<ProductFeeCreate>
