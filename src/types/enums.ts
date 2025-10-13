/**
 * 支付方式枚举
 */
export enum PaymentMethod {
  WECHAT = 'WECHAT', // 微信
  ALIPAY = 'ALIPAY', // 支付宝
  UNIONPAY = 'UNIONPAY', // 银联
  SYSTEM = 'SYSTEM', // 系统
}

/**
 * 支付方式中文标签映射
 */
export const PaymentMethodLabels = {
  [PaymentMethod.WECHAT]: '微信',
  [PaymentMethod.ALIPAY]: '支付宝',
  [PaymentMethod.UNIONPAY]: '银联',
  [PaymentMethod.SYSTEM]: '系统',
} as const;

/**
 * 获取支付方式中文标签
 * @param method 支付方式枚举值
 * @returns 中文标签
 */
export const getPaymentMethodLabel = (method: PaymentMethod): string => {
  return PaymentMethodLabels[method] || method;
};

/**
 * 获取所有支付方式选项
 * @returns 支付方式选项数组
 */
export const getPaymentMethodOptions = () => {
  return Object.entries(PaymentMethodLabels).map(([value, label]) => ({
    value: value as PaymentMethod,
    label,
  }));
};

/**
 * 检查是否为有效的支付方式
 * @param method 待检查的支付方式
 * @returns 是否为有效的支付方式
 */
export const isValidPaymentMethod = (
  method: string
): method is PaymentMethod => {
  return Object.values(PaymentMethod).includes(method as PaymentMethod);
};

/**
 * 充值类型枚举
 */
export enum RechargeType {
  ONE_TIME_PAYMENT = 'ONE_TIME_PAYMENT', // 用户手动支付
  SYSTEM_GRANT = 'SYSTEM_GRANT', // 系统初始时赠送
}

/**
 * 充值类型中文标签映射
 */
export const RechargeTypeLabels = {
  [RechargeType.ONE_TIME_PAYMENT]: '用户手动支付',
  [RechargeType.SYSTEM_GRANT]: '系统初始时赠送',
} as const;

/**
 * 获取充值类型中文标签
 * @param type 充值类型枚举值
 * @returns 中文标签
 */
export const getRechargeTypeLabel = (type: RechargeType): string => {
  return RechargeTypeLabels[type] || type;
};

/**
 * 获取所有充值类型选项
 * @returns 充值类型选项数组
 */
export const getRechargeTypeOptions = () => {
  return Object.entries(RechargeTypeLabels).map(([value, label]) => ({
    value: value as RechargeType,
    label,
  }));
};

/**
 * 检查是否为有效的充值类型
 * @param type 待检查的充值类型
 * @returns 是否为有效的充值类型
 */
export const isValidRechargeType = (type: string): type is RechargeType => {
  return Object.values(RechargeType).includes(type as RechargeType);
};

/**
 * 支付状态枚举
 */
export enum PaymentStatus {
  PENDING = 'PENDING', // 待支付
  PROCESSING = 'PROCESSING', // 支付中
  SUCCESS = 'SUCCESS', // 成功
  FAILED = 'FAILED', // 失败
  CANCELLED = 'CANCELLED', // 已取消
  REFUNDED = 'REFUNDED', // 已退款
}

/**
 * 支付状态中文标签映射
 */
export const PaymentStatusLabels = {
  [PaymentStatus.PENDING]: '待支付',
  [PaymentStatus.PROCESSING]: '支付中',
  [PaymentStatus.SUCCESS]: '成功',
  [PaymentStatus.FAILED]: '失败',
  [PaymentStatus.CANCELLED]: '已取消',
  [PaymentStatus.REFUNDED]: '已退款',
} as const;

/**
 * 获取支付状态中文标签
 * @param status 支付状态枚举值
 * @returns 中文标签
 */
export const getPaymentStatusLabel = (status: PaymentStatus): string => {
  return PaymentStatusLabels[status] || status;
};

/**
 * 获取所有支付状态选项
 * @returns 支付状态选项数组
 */
export const getPaymentStatusOptions = () => {
  return Object.entries(PaymentStatusLabels).map(([value, label]) => ({
    value: value as PaymentStatus,
    label,
  }));
};

/**
 * 检查是否为有效的支付状态
 * @param status 待检查的支付状态
 * @returns 是否为有效的支付状态
 */
export const isValidPaymentStatus = (
  status: string
): status is PaymentStatus => {
  return Object.values(PaymentStatus).includes(status as PaymentStatus);
};
