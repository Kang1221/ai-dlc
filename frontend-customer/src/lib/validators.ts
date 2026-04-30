export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/** 매장 식별자 검증: 1~50자, 영문/숫자/하이픈 */
export function validateStoreId(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: "매장 식별자를 입력해주세요." };
  }
  if (value.length > 50) {
    return { valid: false, error: "매장 식별자는 50자 이하여야 합니다." };
  }
  if (!/^[a-zA-Z0-9-]+$/.test(value)) {
    return { valid: false, error: "매장 식별자는 영문, 숫자, 하이픈만 사용 가능합니다." };
  }
  return { valid: true };
}

/** 테이블 번호 검증: 1~999 정수 */
export function validateTableNumber(value: string | number): ValidationResult {
  const num = typeof value === "string" ? parseInt(value, 10) : value;
  if (isNaN(num) || !Number.isInteger(num)) {
    return { valid: false, error: "테이블 번호는 정수여야 합니다." };
  }
  if (num < 1 || num > 999) {
    return { valid: false, error: "테이블 번호는 1~999 사이여야 합니다." };
  }
  return { valid: true };
}

/** 비밀번호 검증: 8~128자 */
export function validatePassword(value: string): ValidationResult {
  if (!value || value.length === 0) {
    return { valid: false, error: "비밀번호를 입력해주세요." };
  }
  if (value.length < 8) {
    return { valid: false, error: "비밀번호는 8자 이상이어야 합니다." };
  }
  if (value.length > 128) {
    return { valid: false, error: "비밀번호는 128자 이하여야 합니다." };
  }
  return { valid: true };
}

/** 수량 검증: 1~99 정수 */
export function validateQuantity(value: number): ValidationResult {
  if (!Number.isInteger(value)) {
    return { valid: false, error: "수량은 정수여야 합니다." };
  }
  if (value < 1 || value > 99) {
    return { valid: false, error: "수량은 1~99 사이여야 합니다." };
  }
  return { valid: true };
}
